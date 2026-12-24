/**
 * A39 figure templates: subscriptions (c2), receipts that need a rule (c3), special funds (c4), restaurant
 * and events (c5), working back to the cash (c6) and the capital fund (c7). The options are the exact
 * results of named slips.
 */
import { lifeFeeLeft, subscriptionsReceived } from '@/engine/accounting/clubAccounts';
import type { Template } from '../api';
import { RUPEES, amounts, err, figureTemplate, grab, percents, rupees as r, val } from '../C/costing.shared';
import { lines, twoMarks, whole } from './A38.shared';
import { pickClub } from './A39.shared';

const YEAR = 'the year ended 31 March 2026';

// ---------------------------------------------------------------- c2: subscriptions

const twoClasses = figureTemplate({
  id: 'A39.income-from-two-classes-of-members',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [full, student, joined] = [rng.step(120, 260, 10), rng.step(30, 90, 10), rng.step(10, 40, 2)];
    const fee = rng.step(1200, 3000, 200);
    const right = full * fee + (student * fee) / 2 + (joined * fee) / 2;
    const got = right - rng.step(10, 30, 2) * fee;
    return {
      text: `${pickClub(rng)} had ${full} ordinary members and ${student} student members through ${YEAR}. Another ${joined} ordinary members joined on 1 October 2025. The yearly subscription is ${r(fee)}, and students pay half. Members paid ${r(got)} for the year up to 31 March 2026. What income from subscriptions is shown for the year?`,
      conventions: ['A member who joins during the year pays for the months of membership only.'],
      hints: ['Count what the members owe for the year, not what they paid.'],
      working: [
        { title: 'Ordinary members', text: `${full} × ${r(fee)} = ${r(full * fee)}` },
        { title: 'Students', text: `${student} × ${r(fee / 2)} = ${r((student * fee) / 2)}` },
        { title: 'Joined on 1 October, six months', text: `${joined} × ${r(fee / 2)} = ${r((joined * fee) / 2)}` },
        { title: 'Income', text: r(right) },
      ],
      explanation: `The income is ${r(right)}. The part not yet paid, ${r(right - got)}, is an asset.`,
      answer: right,
      errors: [
        err(got, 'Took the money received.', 'Income is what belongs to the year, paid or not.', true),
        err(right + (joined * fee) / 2, 'Charged the new members for the full year.', 'They were members for six months.'),
        err(right + (student * fee) / 2, 'Charged the students the full rate.', 'Students pay half.'),
        err(right - (joined * fee) / 2, 'Left out the new members.', 'They owe six months.'),
        err((full + student + joined) * fee, 'Used one rate for everybody.', 'Students pay half, and new members owe six months.'),
      ],
    };
  },
  check: (q) => {
    const [full = NaN, student = NaN, joined = NaN] = [/had (\d+) ordinary/, /and (\d+) student/, /Another (\d+) ordinary/].map((re) => grab(q, re));
    return ((amounts(q)[0] ?? NaN) * (2 * full + student + joined)) / 2;
  },
});

const DUE = {
  got: 'Received from members during the year', old: 'In that amount: arrears of 2024-25', next: 'In that amount: for 2026-27',
  ahead: 'Received in 2024-25 for 2025-26', arrears: 'Due for 2024-25 on 1 April 2025',
} as const;

const stillDue = figureTemplate({
  id: 'A39.subscriptions-due-from-members',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const members = rng.step(150, 300, 10);
    const fee = rng.step(1000, 2400, 200);
    const income = members * fee;
    const old = rng.step(6000, 18_000, 1000);
    const left = rng.step(2000, 6000, 1000);
    const p = { got: 0, old, next: rng.step(4000, 14_000, 1000), ahead: rng.step(3000, 12_000, 1000), arrears: old + left };
    const due = rng.step(12_000, 40_000, 1000);
    p.got = income - p.ahead - due + p.old + p.next;
    const right = due + left;
    if (Math.abs(p.next - p.ahead) < 1000) return null;
    return {
      text: `${pickClub(rng)} had ${members} members through ${YEAR}, and each owes ${r(fee)} for the year. What amount of subscriptions is shown as due on 31 March 2026?`,
      tables: [lines(DUE, p)],
      conventions: ['The arrears that are still unpaid are expected to be received.'],
      hints: ['Two years can still be owing. Work out this year first.'],
      working: [
        { title: 'For 2025-26', text: `${members} × ${r(fee)} = ${r(income)}` },
        { title: 'Paid for 2025-26 this year', text: `${r(p.got)} − ${r(p.old)} − ${r(p.next)} = ${r(p.got - p.old - p.next)}` },
        { title: 'Due for 2025-26', text: `${r(income)} − ${r(p.got - p.old - p.next)} − ${r(p.ahead)} = ${r(due)}` },
        { title: 'Still due for 2024-25', text: `${r(p.arrears)} − ${r(p.old)} = ${r(left)}` },
        { title: 'In the balance sheet', text: r(right) },
      ],
      explanation: `Members owe ${r(due)} for 2025-26 and ${r(left)} for 2024-25, together ${r(right)}.`,
      answer: right,
      errors: [
        err(due, 'Left out the arrears of 2024-25 that are still unpaid.', 'They were due before this year began, and nobody has paid them or given them up.', true),
        err(right + p.ahead, 'Forgot what some members had paid the year before.', 'Those members owe nothing for 2025-26.'),
        err(income - p.got, 'Compared the income with all the money received.', 'Some of that money was for 2024-25 and for 2026-27.'),
        err(right - p.next, 'Counted the money for 2026-27 as paid for this year.', 'It belongs to the next year, and is a liability.'),
        err(right - p.old, 'Counted the arrears received as paid for this year.', 'They settle what was due for 2024-25.'),
      ],
    };
  },
  check: (q) => grab(q, /had (\d+) members/) * (amounts(q)[0] ?? NaN) - (val(q, DUE.got) - val(q, DUE.old) - val(q, DUE.next)) - val(q, DUE.ahead) + val(q, DUE.arrears) - val(q, DUE.old),
});

const BAL = { dueStart: 'Subscriptions due on 1 April 2025', dueEnd: 'Subscriptions due on 31 March 2026', aheadStart: 'Received in advance on 1 April 2025', aheadEnd: 'Received in advance on 31 March 2026', writtenOff: 'Arrears written off during the year' } as const;

const cashFromMembers = figureTemplate({
  id: 'A39.cash-received-from-members',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const k = (a: number, b: number) => rng.step(a, b, 500);
    const p = { dueStart: k(10_000, 24_000), dueEnd: k(10_000, 24_000), aheadStart: k(3000, 12_000), aheadEnd: k(3000, 12_000), writtenOff: k(1000, 4000) };
    const income = rng.step(1_80_000, 4_20_000, 2000);
    const right = subscriptionsReceived(income, p);
    if (Math.abs(p.dueStart - p.dueEnd) < 2000 || Math.abs(p.aheadStart - p.aheadEnd) < 2000) return null;
    return {
      text: `The Income and Expenditure Account of ${pickClub(rng)} for ${YEAR} shows subscriptions of ${r(income)}. Arrears written off are shown there as a separate expense. What amount from members is entered in the Receipts and Payments Account?`,
      tables: [lines(BAL, p)],
      hints: ['Begin with the income and undo every adjustment.', 'Who paid nothing, though the arrears are gone?'],
      working: [
        { title: 'Arrears received', text: `${r(p.dueStart)} − ${r(p.writtenOff)} = ${r(p.dueStart - p.writtenOff)}` },
        { title: 'For this year', text: `${r(income)} − ${r(p.aheadStart)} − ${r(p.dueEnd)} = ${r(income - p.aheadStart - p.dueEnd)}` },
        { title: 'For next year', text: r(p.aheadEnd) },
        { title: 'Received', text: r(right) },
      ],
      explanation: `Members paid ${r(right)}. The arrears written off brought in no money.`,
      answer: right,
      errors: [
        err(right + p.writtenOff, 'Forgot the arrears that were written off.', 'Those members never paid, so the arrears fell without any receipt.', true),
        err(income + p.dueEnd - p.dueStart + p.writtenOff + p.aheadStart - p.aheadEnd, 'Turned every adjustment the wrong way round.', 'What was due at the start came in this year. What is due at the end did not.'),
        err(right + 2 * (p.aheadStart - p.aheadEnd), 'Exchanged the two amounts received in advance.', 'The advance at the end came in this year; the advance at the start came in last year.'),
        err(income, 'Took the income as the receipt.', 'Balances at both ends of the year make the difference.'),
        err(right + p.aheadStart, 'Left out the advance at the start.', 'It is income of this year, but the money came in last year.'),
      ].filter((e) => e.value > 0),
    };
  },
  check: (q) => (amounts(q)[0] ?? NaN) + val(q, BAL.dueStart) - val(q, BAL.writtenOff) - val(q, BAL.dueEnd) - val(q, BAL.aheadStart) + val(q, BAL.aheadEnd),
});

// ---------------------------------------------------------------- c3: receipts that need a rule

const GOT = {
  entrance: 'Entrance fees', gifts: 'Donations from members, for general use', hall: 'Donations for a new hall', legacy: 'Legacy', hire: 'Hire of the grounds', deposits: 'Deposits for lockers',
} as const;

const incomePart = figureTemplate({
  id: 'A39.receipts-that-are-income',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const k = (a: number, b: number) => rng.step(a, b, 1000);
    const share = rng.pick([40, 50, 60, 75]);
    const p = { entrance: k(20_000, 60_000), gifts: k(8000, 26_000), hall: k(40_000, 1_20_000), legacy: k(50_000, 1_50_000), hire: k(10_000, 34_000), deposits: k(4000, 15_000) };
    const kept = (p.entrance * share) / 100;
    if (share === 50 || !whole(kept / 100)) return null;
    const right = p.entrance - kept + p.gifts + p.hire;
    return {
      text: `${pickClub(rng)} received the amounts below in ${YEAR}. How much of them is credited to the Income and Expenditure Account?`,
      tables: [lines(GOT, p)],
      conventions: [`Under the rules of the club ${share}% of the entrance fees and all legacies are added to the capital fund.`, 'Deposits are returned when a member leaves.'],
      hints: ['Go down the list: capital fund, special fund, liability, or income?'],
      working: [
        { title: 'Entrance fees taken as income', text: `${r(p.entrance)} × ${100 - share}% = ${r(p.entrance - kept)}` },
        { title: 'Donations for general use', text: r(p.gifts) },
        { title: 'Hire of the grounds', text: r(p.hire) },
        { title: 'Income', text: r(right) },
      ],
      explanation: `${r(right)} is income. The donations for the hall go to a fund, the legacy and ${share}% of the entrance fees to the capital fund, and the deposits are owed to the members.`,
      answer: right,
      errors: [
        err(right - p.entrance + 2 * kept, `Took ${share}% of the entrance fees as income.`, `The rule capitalises ${share}%. The other ${100 - share}% are income.`, true),
        err(right + p.deposits, 'Counted the deposits as income.', 'They have to be paid back, so they are a liability.'),
        err(right - p.gifts, 'Left out the donations for general use.', 'The givers named no purpose, and the rules do not capitalise them.'),
        err(right + p.hall, 'Counted the donations for the hall as income.', 'They are tied to the hall and are kept in a fund.'),
        err(right + kept, 'Took all entrance fees as income.', `The rule adds ${share}% of them to the capital fund.`),
      ],
    };
  },
  check: (q) => (val(q, GOT.entrance) * (100 - Number(/(\d+)% of the entrance/.exec(q.conventions[0] ?? '')?.[1]))) / 100 + val(q, GOT.gifts) + val(q, GOT.hire),
});

const DIED = ['one member', 'two members', 'three members'];

const lifeFund = figureTemplate({
  id: 'A39.life-membership-fund-after-a-death',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const years = rng.pick([10, 12, 15]);
    const fee = years * rng.pick([600, 800, 1000, 1200]);
    const [first, second, died] = [rng.int(12, 30), rng.int(6, 15), rng.int(1, 3)];
    const [old, fresh] = [lifeFeeLeft(fee, years, 3), lifeFeeLeft(fee, years, 1)];
    const right = (first - died) * old + second * fresh;
    return {
      text: `${pickClub(rng)} took ${first} life members on 1 April 2023 and ${second} more on 1 April 2025, at ${r(fee)} each. In February 2026, ${DIED[died - 1]} of the first group died. What is the balance of the Life Membership Fund on 31 March 2026?`,
      conventions: [
        `One ${years === 10 ? 'tenth' : years === 12 ? 'twelfth' : 'fifteenth'} of each fee is transferred to income at the end of every year, from the year of joining.`,
        'For a member who dies, the share of that year is transferred first, and the rest of the fee goes to the capital fund.',
      ],
      hints: ['How many shares of each fee are gone by 31 March 2026?'],
      working: [
        { title: 'Yearly share of one fee', text: `${r(fee)} ÷ ${years} = ${r(fee / years)}` },
        { title: 'Members of 2023, three shares gone', text: `(${first} − ${died}) × ${r(old)} = ${r((first - died) * old)}` },
        { title: 'Members of 2025, one share gone', text: `${second} × ${r(fresh)} = ${r(second * fresh)}` },
        { title: 'Fund', text: r(right) },
      ],
      explanation: `${r(right)} is left for ${first - died + second} living members. The ${r(died * old)} left of the other fees went to the capital fund.`,
      answer: right,
      errors: [
        err(right + died * old, 'Left the fees of the members who died in the fund.', 'Nobody has to be served for them any more, so the rest goes to the capital fund.', true),
        err((first - died) * lifeFeeLeft(fee, years, 2) + second * fresh, 'Counted two years for the first group.', 'The years 2023-24, 2024-25 and 2025-26 are over: three shares.'),
        err((first - died) * old + second * fee, 'Left the fees of the second group whole.', 'The first share goes to income in the year of joining.'),
        err((first - died + second) * old, 'Counted three years for both groups.', 'The second group joined on 1 April 2025, so one share is gone.'),
        err((first - died + second) * fee, 'Took no yearly share out at all.', 'A share of every fee is income of each year.'),
      ],
    };
  },
  check: (q) => {
    const share = { tenth: 10, twelfth: 12, fifteenth: 15 }[/One (\w+) of each/.exec(q.conventions[0] ?? '')?.[1] ?? ''] ?? NaN;
    const died = 1 + DIED.findIndex((x) => q.prompt.text.includes(x));
    return ((amounts(q)[0] ?? NaN) / share) * ((grab(q, /took (\d+) life/) - died) * (share - 3) + grab(q, /and (\d+) more/) * (share - 1));
  },
});

// ---------------------------------------------------------------- c4: special funds

const PRIZE = { fund: 'Prize Fund on 1 April 2025', invested: 'Investments of the fund, at face value', got: 'Interest received on them in the year', gift: 'Gift for prizes received in the year', prizes: 'Prizes paid in the year' } as const;

const prizeFund = figureTemplate({
  id: 'A39.prize-fund-with-interest-due',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const pct = rng.pick([6, 7, 8, 9]);
    const invested = rng.step(1_00_000, 2_50_000, 10_000);
    const interest = (invested * pct) / 100;
    const p = { fund: invested + rng.step(4000, 14_000, 500), invested, got: interest / 2, gift: rng.step(2000, 9000, 500), prizes: rng.step(8000, 24_000, 500) };
    if (!whole(p.got / 50) || p.prizes === p.gift + p.got || p.prizes === p.gift + interest) return null;
    const right = p.fund + interest + p.gift - p.prizes;
    return {
      text: `${pickClub(rng)} keeps a Prize Fund. Its investments carry interest at ${pct}% a year and were held all through ${YEAR}. What is the balance of the Prize Fund on 31 March 2026?`,
      tables: [lines(PRIZE, p)],
      hints: ['How much interest did the investments earn in twelve months?'],
      working: [
        { title: 'Interest of the year', text: `${r(invested)} × ${pct}% = ${r(interest)}, of which ${r(interest - p.got)} is still due` },
        { title: 'Prize Fund', text: `${r(p.fund)} + ${r(interest)} + ${r(p.gift)} − ${r(p.prizes)} = ${r(right)}` },
      ],
      explanation: `The fund stands at ${r(right)}. The interest still due is an asset of the club.`,
      answer: right,
      errors: [
        err(right - (interest - p.got), 'Credited only the interest received.', 'The investments were held for twelve months, so the rest is earned and is due.', true),
        err(right + p.prizes, 'Left out the prizes.', 'They are what the fund is for, so they are paid out of it.'),
        err(right - p.gift, 'Left out the gift.', 'It was given for prizes, so it belongs to the fund.'),
        err(right - interest, 'Took the interest to the Income and Expenditure Account.', 'What the investments of a fund earn belongs to the fund.'),
        err(p.fund, 'Left the fund as it was.', 'Interest, gifts and prizes of the year change it.'),
      ],
    };
  },
  check: (q) => val(q, PRIZE.fund) + (val(q, PRIZE.invested) * (percents(q)[0] ?? NaN)) / 100 + val(q, PRIZE.gift) - val(q, PRIZE.prizes),
});

const SOLD = { fund: 'Benevolent Fund on 1 April 2025', invested: 'Its investments on that date, at cost', interest: 'Interest received on them', cost: 'Cost of investments sold in the year', sold: 'Amount received for them', help: 'Help paid to families of members' } as const;

const fundWithSale = figureTemplate({
  id: 'A39.fund-after-a-sale-of-investments',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const k = (a: number, b: number) => rng.step(a, b, 500);
    const invested = rng.step(1_00_000, 2_40_000, 5000);
    const cost = rng.step(30_000, 80_000, 5000);
    const gain = rng.pick([-1, 1, 1]) * k(2000, 9000);
    const p = { fund: invested + k(3000, 12_000), invested, interest: k(6000, 16_000), cost, sold: cost + gain, help: k(20_000, 60_000) };
    const right = p.fund + p.interest + gain - p.help;
    if (p.help === p.sold || p.help === p.cost) return null;
    const word = gain > 0 ? 'profit' : 'loss';
    return {
      text: `${pickClub(rng)} keeps a Benevolent Fund with investments of its own. Some of them were sold during ${YEAR} to pay for help to families. What is the balance of the fund on 31 March 2026?`,
      tables: [lines(SOLD, p)],
      hints: ['Selling an investment turns one asset into another. What does it do to the fund?'],
      working: [
        { title: `${gain > 0 ? 'Profit' : 'Loss'} on the sale`, text: gain > 0 ? `${r(p.sold)} − ${r(cost)} = ${r(gain)}` : `${r(cost)} − ${r(p.sold)} = ${r(-gain)}` },
        { title: 'Fund', text: `${r(p.fund)} + ${r(p.interest)} ${gain > 0 ? '+' : '−'} ${r(Math.abs(gain))} − ${r(p.help)} = ${r(right)}` },
      ],
      explanation: `Only the ${word} of ${r(Math.abs(gain))} touches the fund. It ends at ${r(right)}.`,
      answer: right,
      errors: [
        err(right - gain, `Left out the ${word} on the sale.`, `The fund ${gain > 0 ? 'gains' : 'loses'} what its investments ${gain > 0 ? 'gain' : 'lose'}.`, true),
        err(right - gain + p.sold, 'Added the whole amount received for the investments.', 'The fund contained the cost of the investments already.'),
        err(right - 2 * gain, `Took the ${word} the wrong way round.`, `The investments fetched ${gain > 0 ? 'more' : 'less'} than they had cost.`),
        err(right + p.help, 'Left out the help paid.', 'It is the purpose of the fund, so the fund bears it.'),
        err(right - p.interest, 'Took the interest to the general income of the club.', 'The interest belongs to the fund.'),
      ],
    };
  },
  check: (q) => val(q, SOLD.fund) + val(q, SOLD.interest) + val(q, SOLD.sold) - val(q, SOLD.cost) - val(q, SOLD.help),
});

// ---------------------------------------------------------------- c5: restaurant and events

const dinner = figureTemplate({
  id: 'A39.surplus-on-the-annual-dinner',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const price = rng.step(400, 900, 50);
    const sold = rng.step(120, 260, 10);
    const unpaid = rng.step(6, 24, 2);
    const paid = rng.step(26_000, 70_000, 500);
    const bill = rng.step(3000, 14_000, 500);
    const right = sold * price - paid - bill;
    if (right < 6000 || bill === unpaid * price) return null;
    return {
      text: `${pickClub(rng)} held its annual dinner in March 2026. It sold ${sold} tickets at ${r(price)} each, and ${unpaid} of them were still unpaid on 31 March. Costs of ${r(paid)} were paid, and a caterer’s bill of ${r(bill)} is unpaid. What surplus on the dinner is shown for ${YEAR}?`,
      hints: ['The dinner is over. What did it earn, and what did it cost?'],
      working: [
        { title: 'Tickets sold', text: `${sold} × ${r(price)} = ${r(sold * price)}` },
        { title: 'Cost', text: `${r(paid)} + ${r(bill)} = ${r(paid + bill)}` },
        { title: 'Surplus', text: r(right) },
      ],
      explanation: `The dinner brought ${r(right)}. The unpaid tickets, ${r(unpaid * price)}, are an asset, and the bill is a liability.`,
      answer: right,
      errors: [
        err(right - unpaid * price, 'Counted only the tickets that were paid.', 'The guests came to the dinner and owe the price, so it is earned.', true),
        err(right + bill, 'Left out the unpaid bill.', 'The caterer’s work was done, so it is a cost of the dinner.'),
        err(right + bill - unpaid * price, 'Compared money received with money paid.', 'The surplus counts what was earned and what was used.'),
        err(right + 2 * bill, 'Added the unpaid bill to the income.', 'It is a cost, though it has not been paid.'),
      ],
    };
  },
  check: (q) => {
    const [price = NaN, paid = NaN, bill = NaN] = amounts(q);
    return grab(q, /sold (\d+) tickets/) * price - paid - bill;
  },
});

const FOOD = {
  open: 'Stock of food and drink, 1 April 2025', close: 'Stock of food and drink, 31 March 2026', paid: 'Paid to suppliers of food and drink', credStart: 'Due to these suppliers, 1 April 2025', credEnd: 'Due to these suppliers, 31 March 2026',
  sales: 'Sales of the restaurant', wages: 'Wages of cooks and waiters', free: 'Meals served free to umpires, at cost',
} as const;

const restaurant = figureTemplate({
  id: 'A39.profit-of-the-restaurant',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const k = (a: number, b: number) => rng.step(a, b, 500);
    const p = { open: k(6000, 18_000), close: k(6000, 18_000), paid: rng.step(1_20_000, 2_40_000, 1000), credStart: k(5000, 20_000), credEnd: k(5000, 20_000), sales: 0, wages: rng.step(30_000, 60_000, 1000), free: k(2000, 9000) };
    const bought = p.paid - p.credStart + p.credEnd;
    const used = p.open + bought - p.close - p.free;
    p.sales = Math.round((used * rng.pick([150, 160, 170])) / 100_000) * 1000;
    const right = p.sales - used - p.wages;
    if (right < 8000 || Math.abs(p.credStart - p.credEnd) < 2000 || Math.abs(p.open - p.close) < 1500) return null;
    return {
      text: `What profit did the restaurant of ${pickClub(rng)} make in ${YEAR}?`,
      tables: [lines(FOOD, p)],
      conventions: ['The restaurant bears its own wages. The free meals are charged to match expenses.'],
      hints: ['First the purchases, then the food used for sales.'],
      working: [
        { title: 'Purchases', text: `${r(p.paid)} − ${r(p.credStart)} + ${r(p.credEnd)} = ${r(bought)}` },
        { title: 'Food used for sales', text: `${r(p.open)} + ${r(bought)} − ${r(p.close)} − ${r(p.free)} = ${r(used)}` },
        { title: 'Profit', text: `${r(p.sales)} − ${r(used)} − ${r(p.wages)} = ${r(right)}` },
      ],
      explanation: `The restaurant earned ${r(right)}, which is an income of the club.`,
      answer: right,
      errors: [
        err(p.sales - (p.open + p.paid - p.close - p.free) - p.wages, 'Took the payments to suppliers as the purchases.', 'The amounts due at both ends of the year have to be brought in.', true),
        err(right + 2 * (p.credEnd - p.credStart), 'Exchanged the two amounts due to suppliers.', 'What was due at the start belongs to purchases of last year.'),
        err(right - p.free, 'Left the free meals in the cost of the restaurant.', 'They were not sold. Match expenses bear them.'),
        err(right + p.wages, 'Left out the wages.', 'Cooks and waiters work for the restaurant only.'),
        err(right - 2 * (p.close - p.open), 'Exchanged the two stocks.', 'The opening stock was used this year, and the closing stock is still there.'),
      ].filter((e) => e.value > 0),
    };
  },
  check: (q) => {
    const v = (k: keyof typeof FOOD) => val(q, FOOD[k]);
    return v('sales') + v('close') + v('free') + v('credStart') - v('open') - v('paid') - v('credEnd') - v('wages');
  },
});

const GOODS = {
  open: 'Stock of balls and nets, 1 April 2025', close: 'Stock of balls and nets, 31 March 2026', paid: 'Paid to the dealer in the year', credStart: 'Due to the dealer, 1 April 2025', credEnd: 'Due to the dealer, 31 March 2026',
  old: 'Received for used balls and nets',
} as const;

const goodsUsed = figureTemplate({
  id: 'A39.sports-goods-used-in-the-year',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const k = (a: number, b: number) => rng.step(a, b, 500);
    const p = { open: k(6000, 20_000), close: k(6000, 20_000), paid: k(40_000, 90_000), credStart: k(4000, 16_000), credEnd: k(4000, 16_000), old: k(1000, 5000) };
    const bought = p.paid - p.credStart + p.credEnd;
    const right = p.open + bought - p.close - p.old;
    if (Math.abs(p.open - p.close) < 1500 || Math.abs(p.credStart - p.credEnd) < 1500) return null;
    return {
      text: `${pickClub(rng)} buys all its balls and nets on credit from one dealer. What amount for them is charged in the Income and Expenditure Account for ${YEAR}?`,
      tables: [lines(GOODS, p)],
      conventions: ['The amount received for used balls and nets is deducted from their cost.'],
      hints: ['First find what was bought. Then ask how much of it is still in the store.'],
      working: [
        { title: 'Bought', text: `${r(p.paid)} − ${r(p.credStart)} + ${r(p.credEnd)} = ${r(bought)}` },
        { title: 'Used up', text: `${r(p.open)} + ${r(bought)} − ${r(p.close)} = ${r(right + p.old)}` },
        { title: 'Charged', text: `${r(right + p.old)} − ${r(p.old)} = ${r(right)}` },
      ],
      explanation: `The expense of the year is ${r(right)}. The stock of ${r(p.close)} is an asset, and the ${r(p.credEnd)} due to the dealer is a liability.`,
      answer: right,
      errors: [
        err(p.open + p.paid - p.close - p.old, 'Took the payments to the dealer as the purchases.', 'The amounts due at both ends of the year have to be brought in.', true),
        err(bought - p.old, 'Charged all that was bought, and left out the stocks.', 'The opening stock was used too, and the closing stock is still there.'),
        err(right + 2 * (p.close - p.open), 'Exchanged the two stocks.', 'The opening stock was there to be used. The closing stock has not been used yet.'),
        err(right + 2 * (p.credStart - p.credEnd), 'Exchanged the two amounts due to the dealer.', 'What was due at the start belongs to purchases of last year.'),
        err(right + p.old, 'Left out the money for the used balls and nets.', 'The club deducts it from their cost.'),
        err(p.paid, 'Took the payment as the expense.', 'It belongs to the Receipts and Payments Account.'),
      ].filter((e) => e.value > 0),
    };
  },
  check: (q) => {
    const v = (k: keyof typeof GOODS) => val(q, GOODS[k]);
    return v('open') - v('close') + v('paid') + v('credEnd') - v('credStart') - v('old');
  },
});

const BAR = { open: 'Stock on 1 April 2025, at cost', bought: 'Purchases of the year', sales: 'Sales of the year', counted: 'Stock counted on 31 March 2026, at cost' } as const;

const missingStock = figureTemplate({
  id: 'A39.stock-missing-from-the-counter',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const pct = rng.pick([20, 25, 40, 50, 60]);
    const used = rng.step(90_000, 2_00_000, 5000);
    const sales = (used * (100 + pct)) / 100;
    const open = rng.step(12_000, 30_000, 500);
    const book = rng.step(14_000, 34_000, 500);
    const right = rng.int(1, 5) * 10 * (100 + pct);
    const p = { open, bought: used + book - open, sales, counted: book - right };
    const viaPrice = open + p.bought - (sales * (100 - pct)) / 100;
    if (!whole(sales / 500) || p.counted < 6000) return null;
    return {
      text: `The snack counter of ${pickClub(rng)} sells everything at cost plus ${pct}%. The committee fears that goods are missing. What is the cost of the goods missing on 31 March 2026?`,
      tables: [lines(BAR, p)],
      hints: ['What should be on the shelves, if only the goods sold had left them?'],
      working: [
        { title: 'Cost of the goods sold', text: `${r(sales)} × 100 ÷ ${100 + pct} = ${r(used)}` },
        { title: 'Stock that should be there', text: `${r(open)} + ${r(p.bought)} − ${r(used)} = ${r(book)}` },
        { title: 'Missing', text: `${r(book)} − ${r(p.counted)} = ${r(right)}` },
      ],
      explanation: `Goods that cost ${r(right)} are missing. They are taken out of the cost of sales and shown as a loss.`,
      answer: right,
      errors: [
        err(book, 'Stopped at the stock that should be there.', 'The goods counted are not missing.', true),
        err(viaPrice - p.counted, `Took ${pct}% off the sales to reach cost.`, `The ${pct}% is on cost, so cost is sales × 100 ÷ ${100 + pct}.`),
        err((right * (100 + pct)) / 100, 'Gave the selling price of the missing goods.', 'The question asks for their cost.'),
        err((right * 100) / (100 + pct), 'Took the profit out of the missing goods once more.', 'The stock that should be there is worked at cost already.'),
        err(Math.abs(open - p.counted), 'Compared the two stocks.', 'Purchases and sales of the year change the stock as well.'),
      ].filter((e) => e.value > 0),
    };
  },
  check: (q) => val(q, BAR.open) + val(q, BAR.bought) - (val(q, BAR.sales) * 100) / (100 + (percents(q)[0] ?? NaN)) - val(q, BAR.counted),
});

// ---------------------------------------------------------------- c6: working back to the cash

const PAY = { owedStart: 'Outstanding on 1 April 2025', owedEnd: 'Outstanding on 31 March 2026', aheadStart: 'Paid in advance on 1 April 2025', aheadEnd: 'Paid in advance on 31 March 2026' } as const;

const paidSalaries = figureTemplate({
  id: 'A39.salaries-paid-from-the-expense',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const k = () => rng.step(2000, 12_000, 500);
    const p = { owedStart: k(), owedEnd: k(), aheadStart: k(), aheadEnd: k() };
    const cost = rng.step(1_20_000, 2_60_000, 1000);
    const right = cost + p.owedStart - p.owedEnd - p.aheadStart + p.aheadEnd;
    if (Math.abs(p.owedStart - p.owedEnd) < 1500 || Math.abs(p.aheadStart - p.aheadEnd) < 1500 || Math.abs(right - cost) < 1000) return null;
    return {
      text: `The Income and Expenditure Account of ${pickClub(rng)} charges salaries of ${r(cost)} for ${YEAR}. What amount for salaries is entered in the Receipts and Payments Account?`,
      tables: [lines(PAY, p, 'Salaries')],
      hints: ['Which of the four amounts were paid in this year?'],
      working: [
        { title: 'Salaries of last year paid now', text: `+ ${r(p.owedStart)}` },
        { title: 'Salaries of this year not yet paid', text: `− ${r(p.owedEnd)}` },
        { title: 'Paid last year for this year', text: `− ${r(p.aheadStart)}` },
        { title: 'Paid now for next year', text: `+ ${r(p.aheadEnd)}` },
        { title: 'Payment', text: `${r(cost)} + ${r(p.owedStart)} − ${r(p.owedEnd)} − ${r(p.aheadStart)} + ${r(p.aheadEnd)} = ${r(right)}` },
      ],
      explanation: `The club paid ${r(right)} in the year.`,
      answer: right,
      errors: [
        err(2 * cost - right, 'Went from payment to expense, not from expense to payment.', 'Working back turns every sign round.', true),
        err(right + 2 * (p.aheadStart - p.aheadEnd), 'Exchanged the two amounts paid in advance.', 'The advance at the end was paid this year.'),
        err(right + 2 * (p.owedEnd - p.owedStart), 'Exchanged the two outstanding amounts.', 'What was outstanding at the start was paid this year.'),
        err(cost, 'Took the expense as the payment.', 'Balances at both ends of the year make the difference.'),
      ],
    };
  },
  check: (q) => (amounts(q)[0] ?? NaN) + val(q, PAY.owedStart) - val(q, PAY.owedEnd) - val(q, PAY.aheadStart) + val(q, PAY.aheadEnd),
});

const GEAR = { open: 'Sports equipment, 1 April 2025', close: 'Sports equipment, 31 March 2026', dep: 'Depreciation of the year', book: 'Book value of an old machine given in exchange', allowed: 'Amount the dealer allowed for it' } as const;

const equipment = figureTemplate({
  id: 'A39.cash-paid-for-equipment',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const k = (a: number, b: number) => rng.step(a, b, 500);
    const book = k(8000, 20_000);
    const p = { open: rng.step(1_20_000, 2_40_000, 1000), close: 0, dep: k(12_000, 30_000), book, allowed: k(3000, book - 2000) };
    const price = rng.step(40_000, 1_10_000, 1000);
    p.close = p.open - book + price - p.dep;
    const right = price - p.allowed;
    return {
      text: `${pickClub(rng)} bought one new rolling machine in ${YEAR}. The dealer took an old one in part payment, and the rest was paid by cheque. What amount is entered for the machine in the Receipts and Payments Account?`,
      tables: [lines(GEAR, p)],
      conventions: ['Equipment is shown at its written down value. The depreciation relates to the equipment kept.'],
      hints: ['Draw up the Equipment Account and find the price of the new machine.', 'How much of that price was paid in money?'],
      working: [
        { title: 'Price of the new machine', text: `${r(p.close)} + ${r(p.dep)} + ${r(book)} − ${r(p.open)} = ${r(price)}` },
        { title: 'Paid by cheque', text: `${r(price)} − ${r(p.allowed)} = ${r(right)}` },
      ],
      explanation: `The cheque was ${r(right)}. The loss on the old machine, ${r(book - p.allowed)}, is an expense without any payment.`,
      answer: right,
      errors: [
        err(price, 'Stopped at the price of the new machine.', 'The old machine paid for a part of it.', true),
        err(price - book, 'Deducted the book value of the old machine.', 'The dealer allowed another amount for it.'),
        err(p.close + p.dep - p.open - p.allowed, 'Left out the old machine that went off the books.', 'Its book value left the account, so more was added than the balances show.'),
        err(p.close + book - p.open - p.allowed, 'Left out the depreciation.', 'The balance fell by the depreciation as well, so the addition was larger.'),
        err(price + p.allowed, 'Added what the dealer allowed.', 'It reduces the cheque.'),
      ].filter((e) => e.value > 0),
    };
  },
  check: (q) => val(q, GEAR.close) + val(q, GEAR.dep) + val(q, GEAR.book) - val(q, GEAR.open) - val(q, GEAR.allowed),
});

const FLOW = {
  open: 'Bank balance, 1 April 2025', surplus: 'Surplus of the year', dep: 'Depreciation charged', life: 'Transfer from the Life Membership Fund, credited to income', entrance: 'Entrance fees added to the capital fund',
  bought: 'Furniture bought and paid for', due: 'Rise in subscriptions due', owing: 'Rise in outstanding expenses',
} as const;

const closingBank = figureTemplate({
  id: 'A39.bank-balance-from-the-surplus',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const k = (a: number, b: number) => rng.step(a, b, 500);
    const p = { open: k(20_000, 70_000), surplus: k(20_000, 60_000), dep: k(8000, 24_000), life: k(4000, 14_000), entrance: k(10_000, 30_000), bought: k(24_000, 70_000), due: k(3000, 12_000), owing: k(2000, 9000) };
    const right = p.open + p.surplus + p.dep - p.life + p.entrance - p.bought - p.due + p.owing;
    if (right < 12_000 || p.dep === p.life || p.due === p.owing) return null;
    return {
      text: `The books of ${pickClub(rng)} give these figures for ${YEAR}. No other balance changed. What is the bank balance on 31 March 2026?`,
      tables: [lines(FLOW, p)],
      hints: ['Begin with the opening balance and the surplus. Which items of the surplus moved no money?', 'Then bring in the money that never touched the surplus.'],
      working: [
        { title: 'Money from the surplus', text: `${r(p.surplus)} + ${r(p.dep)} − ${r(p.life)} − ${r(p.due)} + ${r(p.owing)} = ${r(p.surplus + p.dep - p.life - p.due + p.owing)}` },
        { title: 'Capital items', text: `+ ${r(p.entrance)} − ${r(p.bought)}` },
        { title: 'Bank balance', text: `with the ${r(p.open)} at the start: ${r(right)}` },
      ],
      explanation: `The bank balance is ${r(right)}. Depreciation and the transfer from the fund changed the surplus and not the bank.`,
      answer: right,
      errors: [
        err(right + p.life, 'Left the transfer from the Life Membership Fund in.', 'It raised the surplus, but the members had paid when they joined.', true),
        err(right - p.dep, 'Left out the depreciation.', 'It reduced the surplus without any payment, so it is added back.'),
        err(right + 2 * p.due - 2 * p.owing, 'Turned the two rises the wrong way round.', 'A rise in what members owe is money not received; a rise in unpaid expenses is money not paid.'),
        err(right - p.entrance, 'Left out the entrance fees.', 'They came in, though they went to the capital fund.'),
        err(right + p.bought, 'Left out the furniture.', 'It was paid for, though it is no expense.'),
      ],
    };
  },
  check: (q) => {
    const v = (k: keyof typeof FLOW) => val(q, FLOW[k]);
    return v('open') + v('surplus') + v('dep') + v('entrance') + v('owing') - v('life') - v('bought') - v('due');
  },
});

// ---------------------------------------------------------------- c7: the capital fund

const START = {
  building: 'Club house', furniture: 'Furniture', prizeInv: 'Investments of the Prize Fund', due: 'Subscriptions due', cash: 'Cash in hand',
  overdraft: 'Bank overdraft', prize: 'Prize Fund', ahead: 'Subscriptions received in advance', suppliers: 'Due to suppliers',
} as const;
const OWNED = ['building', 'furniture', 'prizeInv', 'due', 'cash'] as const;
const OWED = ['overdraft', 'prize', 'ahead', 'suppliers'] as const;

const openingFund = figureTemplate({
  id: 'A39.opening-fund-with-overdraft-and-prizes',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const k = (a: number, b: number) => rng.step(a, b, 500);
    const prizeInv = rng.step(40_000, 80_000, 5000);
    const p = {
      building: rng.step(3_00_000, 6_00_000, 10_000), furniture: rng.step(50_000, 1_20_000, 2000), prizeInv, due: k(8000, 20_000), cash: k(2000, 9000),
      overdraft: k(12_000, 40_000), prize: prizeInv + k(1500, 6000), ahead: k(3000, 10_000), suppliers: k(5000, 18_000),
    };
    const lost = k(1500, 5000);
    const right = OWNED.reduce((a, x) => a + p[x], 0) - OWED.reduce((a, x) => a + p[x], 0);
    return {
      text: `These are the balances of ${pickClub(rng)} on 1 April 2025. In August 2025 it was decided to write off ${r(lost)} of the subscriptions due. What was the capital fund on 1 April 2025?`,
      tables: [lines(START, p)],
      hints: ['Put every balance on its side. Did the club know in April what it would decide in August?'],
      working: [
        { title: 'Assets', text: `${OWNED.map((x) => r(p[x])).join(' + ')} = ${r(OWNED.reduce((a, x) => a + p[x], 0))}` },
        { title: 'Liabilities and the Prize Fund', text: `${OWED.map((x) => r(p[x])).join(' + ')} = ${r(OWED.reduce((a, x) => a + p[x], 0))}` },
        { title: 'Capital fund', text: r(right) },
      ],
      explanation: `The capital fund was ${r(right)}. The arrears written off are an expense of 2025-26.`,
      answer: right,
      errors: [
        err(right + p.prize, 'Left out the Prize Fund.', 'Its investments are among the assets, but they are kept for prizes. The fund has to be deducted.', true),
        err(right + 2 * p.overdraft, 'Added the overdraft to the assets.', 'The club owes it to the bank.'),
        err(right - lost, 'Deducted the arrears written off later.', 'On 1 April 2025 they were still due. The loss belongs to the year.'),
        err(right - p.due, 'Left out the subscriptions due.', 'They are claims on the members, so they are an asset.'),
        err(right + 2 * p.ahead, 'Counted the subscriptions received in advance as an asset.', 'The money is in the bank already. What is left is the duty to serve the members.'),
      ],
    };
  },
  check: (q) => OWNED.reduce((a, x) => a + val(q, START[x]), 0) - OWED.reduce((a, x) => a + val(q, START[x]), 0),
});

const FUNDS = { open: 'Capital fund, 1 April 2025', close: 'Capital fund, 31 March 2026', entrance: 'Entrance fees added to the capital fund', legacy: 'Legacy added to the capital fund', gift: 'Gift for the Prize Fund', loan: 'Loan received from a member' } as const;

const surplusFromFunds = figureTemplate({
  id: 'A39.surplus-from-two-capital-funds',
  conceptId: 'c7',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const k = (a: number, b: number) => rng.step(a, b, 1000);
    const right = k(20_000, 60_000);
    const p = { open: k(2_00_000, 5_00_000), close: 0, entrance: k(8000, 26_000), legacy: k(20_000, 60_000), gift: k(3000, 9000), loan: k(10_000, 18_000) };
    p.close = p.open + p.entrance + p.legacy + right;
    return {
      text: `The Income and Expenditure Account of ${pickClub(rng)} for ${YEAR} is lost. The balance sheets and a list of special receipts are left. What was the surplus of the year?`,
      tables: [lines(FUNDS, p)],
      conventions: ['Apart from the surplus, nothing else was added to the capital fund or taken from it.'],
      hints: ['The capital fund grew for more than one reason.'],
      working: [
        { title: 'Growth of the capital fund', text: `${r(p.close)} − ${r(p.open)} = ${r(p.close - p.open)}` },
        { title: 'Surplus', text: `${r(p.close - p.open)} − ${r(p.entrance)} − ${r(p.legacy)} = ${r(right)}` },
      ],
      explanation: `The surplus was ${r(right)}. The gift is in the Prize Fund and the loan is a liability, so neither touched the capital fund.`,
      answer: right,
      errors: [
        err(p.close - p.open, 'Took the whole growth of the capital fund as the surplus.', 'Entrance fees and the legacy went to the fund directly.', true),
        err(right + p.entrance, 'Deducted the legacy only.', 'The entrance fees were added to the fund as well.'),
        err(right + p.legacy, 'Deducted the entrance fees only.', 'The legacy was added to the fund as well.'),
        err(right - p.gift, 'Deducted the gift for prizes as well.', 'It went to the Prize Fund and never entered the capital fund.'),
        err(right - p.loan, 'Deducted the loan as well.', 'A loan is a liability and never enters the capital fund.'),
      ],
    };
  },
  check: (q) => val(q, FUNDS.close) - val(q, FUNDS.open) - val(q, FUNDS.entrance) - val(q, FUNDS.legacy),
});

const GROW = {
  open: 'Capital fund, 1 April 2025', deficit: 'Deficit of the year', entrance: 'Entrance fees received', hall: 'Building Fund, before any transfer', spent: 'Cost of the new hall, finished and paid in March 2026', life: 'Left of the fee of a life member who died',
} as const;

const closingFund = figureTemplate({
  id: 'A39.closing-fund-after-the-new-hall',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const k = (a: number, b: number) => rng.step(a, b, 1000);
    const hall = k(1_50_000, 3_00_000);
    const over = rng.pick([-1, 1]) * k(12_000, 50_000);
    const p = { open: k(3_00_000, 6_00_000), deficit: k(8000, 34_000), entrance: rng.step(12_000, 40_000, 2000), hall, spent: hall + over, life: rng.step(3000, 9000, 500) };
    const moved = Math.min(p.hall, p.spent);
    const right = p.open - p.deficit + p.entrance / 2 + moved + p.life;
    return {
      text: `What is the capital fund of ${pickClub(rng)} on 31 March 2026?`,
      tables: [lines(GROW, p)],
      conventions: ['Half of the entrance fees is capitalised. The other half is in the income of the year already.', 'When the hall is finished, the part of the Building Fund that was used for it is transferred to the capital fund.'],
      hints: ['How much of the cost of the hall could the Building Fund pay?'],
      working: [
        { title: 'Used from the Building Fund', text: over > 0 ? `the whole ${r(p.hall)}; the other ${r(over)} came out of the general money of the club` : `${r(p.spent)}; ${r(-over)} stays in the Building Fund` },
        { title: 'Capital fund', text: `${r(p.open)} − ${r(p.deficit)} + ${r(p.entrance / 2)} + ${r(moved)} + ${r(p.life)} = ${r(right)}` },
      ],
      explanation: `The capital fund ends at ${r(right)}. The hall stands among the assets at ${r(p.spent)}.`,
      answer: right,
      errors: [
        err(right + over * (over > 0 ? 1 : -1), over > 0 ? 'Transferred the full cost of the hall.' : 'Transferred the whole Building Fund.', over > 0 ? 'The fund contained less than that. The rest of the cost only turned bank balance into building.' : 'The part that was not used is still held for its purpose.', true),
        err(right - moved, 'Left out the transfer from the Building Fund.', 'The hall is built, so the fund is free by the amount used.'),
        err(right + 2 * p.deficit, 'Added the deficit.', 'A deficit makes the capital fund smaller.'),
        err(right + p.entrance / 2, 'Added all the entrance fees.', 'The other half is in the income of the year, and is counted in the deficit.'),
        err(right - p.life, 'Left out the fee of the life member who died.', 'Nobody has to be served for it any more.'),
      ],
    };
  },
  check: (q) => val(q, GROW.open) - val(q, GROW.deficit) + val(q, GROW.entrance) / 2 + Math.min(val(q, GROW.hall), val(q, GROW.spent)) + val(q, GROW.life),
});

export const figureTemplates: Template[] = [
  twoClasses, stillDue, cashFromMembers, incomePart, lifeFund, prizeFund, fundWithSale, dinner, restaurant, goodsUsed, missingStock, paidSalaries, equipment, closingBank, openingFund, surplusFromFunds, closingFund,
].map((t) => twoMarks(t));
