/** R11 figure templates: quota and special drawing rights, deposits outside the home market, a note with bounds, and the balance of payments with reserves and errors. */
import { table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import { currentAccount, errorsAndOmissions, monthsOfImports, reserveChange, unitValue, type BasketPart } from '@/engine/markets/payments';
import { toDecimals } from '@/engine/math/round';
import type { Template } from '../api';
import type { FigureFormat } from '../shared/objective';
import type { OptionFormat } from '../C/costing.shared';
import { PERCENT } from '../C/costing.shared';
import { PAISE } from '../K/K16.shared';
import { BALANCE, BILLION, RESERVES, balance, bn, cellOf, chain, err, figureTemplate, grab, keyed, patiently, percents, pickCountry, readCell, rowsOf, signedFigure, tidy, twoMarks, unitsText } from './R11.shared';

const mn = (x: number): string => `${unitsText(tidy(x), 0)} million`;
const DOLLAR_MN: OptionFormat = { dp: 0, text: (n) => `$ ${mn(n)}`, roundingNote: 'Amounts in the options are rounded to whole millions.' };
const SDR_MN: OptionFormat = { dp: 1, text: (n) => `SDR ${toDecimals(n, 1)} million`, roundingNote: 'Amounts in the options are rounded to one decimal place.' };
const DOLLARS: OptionFormat = { dp: 0, text: (n) => `$ ${n.toLocaleString('en-US')}`, roundingNote: 'Amounts in the options are rounded to whole dollars.' };
const usd = (x: number): string => DOLLARS.text(Math.round(x));
const MONTHS: OptionFormat = { dp: 1, text: (n) => `${toDecimals(n, 1)} months`, roundingNote: 'Months in the options are rounded to one decimal place.' };
const dollarsIn = (s: string): number[] => [...s.matchAll(/\$ ([\d,]+(?:\.\d+)?)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));

// ---------------------------------------------------------------- c1: quota and SDR

const quota = figureTemplate({
  id: 'R11.dollars-for-a-larger-quota',
  conceptId: 'c1',
  difficulty: 'easy',
  format: DOLLAR_MN,
  build: patiently((rng) => {
    const old = rng.step(400, 3000, 100);
    const rise = rng.step(200, 1600, 40);
    const rate = rng.pick([1.3, 1.32, 1.35, 1.38, 1.4, 1.42, 1.45]);
    const answer = tidy((rise / 4) * rate);
    if (!Number.isInteger(answer) || rise >= old) return null;
    return {
      text: `The quota of ${pickCountry(rng)} in the International Monetary Fund rises from SDR ${mn(old)} to SDR ${mn(old + rise)}. The country pays 25% of the increase in reserve assets and the rest in its own currency. It pays the reserve part in US dollars, and 1 SDR is worth $ ${toDecimals(rate, 2)}. How many dollars does it need?`,
      hints: ['How large is the increase, and which part of it is wanted?'],
      working: [
        { title: 'Reserve part', text: `(${unitsText(old + rise, 0)} - ${unitsText(old, 0)}) × 25% = SDR ${mn(rise / 4)}` },
        { title: 'In dollars', text: `${unitsText(rise / 4, 0)} × ${toDecimals(rate, 2)} = $ ${mn(answer)}` },
      ],
      explanation: `$ ${mn(answer)}. The dollars are not lost: the reserve part stays a reserve of the country, which it can draw on without conditions.`,
      answer,
      errors: keyed(rng, [
        err(rise * rate, 'Paid the whole increase in dollars.', 'Three quarters of it are paid in the country’s own currency.'),
        err(((old + rise) / 4) * rate, 'Took a quarter of the whole new quota.', 'The old quota has been paid already.'),
        err(rise * 0.75 * rate, 'Took the part that is paid in the own currency.', 'The reserve part is the quarter.'),
        err(rise / 4 / rate, 'Divided by the rate.', 'One SDR is worth more than one dollar, so more dollars than SDRs are needed.'),
        err(rise / 4, 'Stopped at SDRs.', 'The dollars are asked for.'),
      ], 3),
    };
  }, 60),
  check: (q) => {
    const [a = NaN, b = NaN] = [...q.prompt.text.matchAll(/SDR ([\d,]+) million/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
    return 0.25 * (b - a) * (dollarsIn(q.prompt.text)[0] as number);
  },
});

const sdrInterest = figureTemplate({
  id: 'R11.interest-on-used-drawing-rights',
  conceptId: 'c1',
  difficulty: 'medium',
  format: SDR_MN,
  build: patiently((rng) => {
    const allotted = rng.step(800, 6000, 100);
    const held = rng.step(200, 5000, 100);
    const rate = rng.pick([2.5, 2.8, 3, 3.2, 3.5, 4]);
    if (held > allotted * 0.8 || held < allotted * 0.2) return null;
    const answer = tidy(((allotted - held) * rate) / 100);
    return {
      text: `${pickCountry(rng)} has been allocated special drawing rights of SDR ${mn(allotted)} over the years. It has exchanged some of them for euros and now holds SDR ${mn(held)}. A member pays interest on its allocations and receives interest on its holdings, both at the SDR interest rate, which is ${toDecimals(rate, 1)}% a year. What does the country pay net in a year?`,
      conventions: ['The holdings and the rate stay the same all year.'],
      hints: ['On which part do paying and receiving not cancel out?'],
      working: [
        { title: 'Used so far', text: `${unitsText(allotted, 0)} - ${unitsText(held, 0)} = SDR ${mn(allotted - held)}` },
        { title: 'Net interest', text: `${unitsText(allotted - held, 0)} × ${toDecimals(rate, 1)}% = SDR ${toDecimals(answer, 1)} million` },
      ],
      explanation: `SDR ${toDecimals(answer, 1)} million. An allocation that is not used costs nothing, as both sums of interest are equal. Whoever has used it pays the rate on the part used, which works like a loan without a date of repayment.`,
      answer,
      errors: keyed(rng, [
        err((allotted * rate) / 100, 'Charged interest on the whole allocation.', 'Interest received on the holdings has to be set off.'),
        err((held * rate) / 100, 'Took the interest on what is still held.', 'This is what the country receives.'),
        err(((allotted + held) * rate) / 100, 'Added the two sums.', 'One is paid and the other received.'),
        err(((allotted - held) * rate) / 200, 'Took half a year.', 'A whole year is asked for.'),
      ]),
    };
  }, 30),
  check: (q) => {
    const [a = NaN, b = NaN] = [...q.prompt.text.matchAll(/SDR ([\d,]+) million/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
    return ((a - b) * (percents(q)[0] as number)) / 100;
  },
});

const basket = figureTemplate({
  id: 'R11.rupee-value-of-a-basket-unit',
  conceptId: 'c1',
  difficulty: 'complex',
  format: PAISE,
  build: patiently((rng) => {
    const euro = rng.pick([1.05, 1.1, 1.15, 1.2]);
    const yuan = rng.pick([6.8, 7, 7.2]);
    const yen = rng.pick([140, 144, 150, 160]);
    const inr = rng.int(84, 96);
    const parts: BasketPart[] = [
      { amount: rng.pick([0.5, 0.55, 0.6]), perDollar: 1 },
      { amount: rng.pick([0.3, 0.4, 0.5]), dollars: euro },
      { amount: tidy(yuan * rng.pick([0.1, 0.15, 0.2])), perDollar: yuan },
      { amount: tidy(yen * rng.pick([0.05, 0.1, 0.075])), perDollar: yen },
    ];
    const value = tidy(unitValue(parts));
    const answer = tidy(value * inr);
    const [a, b, c, d] = parts as [BasketPart, BasketPart, BasketPart, BasketPart];
    const [B, C, D] = [b.amount * euro, c.amount / yuan, d.amount / yen];
    return {
      text: `Some central banks create a reserve unit of their own, built like the special drawing right. One unit holds the fixed amounts in the table. A dollar costs ₹ ${inr}. What is one unit worth in rupees?`,
      tables: [table(['Currency', 'Amount in one unit', 'Rate today'], [
        ['US dollar', String(a.amount), '—'],
        ['Euro', String(b.amount), `1 euro = $ ${toDecimals(euro, 2)}`],
        ['Renminbi', String(c.amount), `$ 1 = ${toDecimals(yuan, 2)} renminbi`],
        ['Yen', String(d.amount), `$ 1 = ${yen} yen`],
      ])],
      hints: ['Turn each amount into dollars. Which rates give dollars for one unit, and which give units for one dollar?'],
      working: [
        { title: 'In dollars', text: `${a.amount} + ${b.amount} × ${toDecimals(euro, 2)} + ${c.amount} ÷ ${toDecimals(yuan, 2)} + ${d.amount} ÷ ${yen} = ${a.amount} + ${tidy(B)} + ${tidy(C)} + ${tidy(D)} = $ ${tidy(value)}` },
        { title: 'In rupees', text: `${tidy(value)} × ${inr} = ₹ ${toDecimals(answer, 2)}` },
      ],
      explanation: `₹ ${toDecimals(answer, 2)}. The amounts are fixed and the rates move, so a currency that rises gains weight in the basket. A fall of one currency is softened by the others. This is why such a unit is steadier than any single currency in it.`,
      answer,
      errors: keyed(rng, [
        err((a.amount + b.amount / euro + C + D) * inr, 'Divided the euros by their rate.', 'The rate tells how many dollars one euro brings, so multiply.'),
        err((B + C + D) * inr, 'Left out the dollars in the unit.', 'They are a part of the basket like the others.'),
        err((a.amount + B + C) * inr, 'Left out the yen as too small.', `${d.amount} yen are worth $ ${tidy(D)}.`),
        err((a.amount + B + c.amount + D) * inr, 'Counted a renminbi as a dollar.', `It takes ${toDecimals(yuan, 2)} renminbi to get one dollar.`),
        err((a.amount + b.amount + C + D) * inr, 'Counted a euro as a dollar.', `One euro brings $ ${toDecimals(euro, 2)}.`),
        err((a.amount + B * euro + C + D) * inr, 'Used the rate of the euro twice.', 'The amount is multiplied by the rate once.'),
      ], 6),
    };
  }, 30),
  check: (q) => {
    const inr = grab(q, /costs ₹ (\d+)/);
    const usdOf = rowsOf(q).map((r) => {
      const amount = Number(r[1]);
      const [, x = '1'] = /\$ ([\d.]+)$/.exec(r[2] ?? '') ?? [];
      const [, y = '1'] = /= ([\d.]+) (?:renminbi|yen)/.exec(r[2] ?? '') ?? [];
      return (amount * Number(x)) / Number(y);
    });
    return usdOf.reduce((s, x) => s + x, 0) * inr;
  },
});

// ---------------------------------------------------------------- c4 and c5: deposits and notes

const BANKS = ['a bank in Singapore', 'a bank in London', 'a bank in Dubai', 'a bank in Hong Kong', 'a bank in GIFT City'] as const;
const deposit = figureTemplate({
  id: 'R11.interest-on-a-eurodollar-deposit',
  conceptId: 'c4',
  difficulty: 'medium',
  format: DOLLARS,
  build: patiently((rng) => {
    const sum = rng.step(3, 30, 1) * 1_000_000;
    const days = rng.pick([45, 60, 73, 90, 120, 146, 180]);
    const rate = rng.pick([3.6, 4.2, 4.5, 4.8, 5.4]);
    const answer = tidy((sum * rate * days) / 36000);
    if (!Number.isInteger(answer)) return null;
    return {
      text: `An exporter places $ ${sum / 1_000_000} million with ${rng.pick(BANKS)} for ${days} days at ${toDecimals(rate, 1)}% a year. As is usual for dollars, the interest is worked out for the days that pass, on a year of 360 days. How much interest does the exporter get?`,
      hints: ['Which part of the year does the interest count?'],
      working: [{ title: 'Interest', text: `${usd(sum)} × ${toDecimals(rate, 1)}% × ${days} ÷ 360 = ${usd(answer)}` }],
      explanation: `${usd(answer)}. A year of 360 days gives a little more than one of 365 days at the same stated rate. Pounds and rupees use 365 days, so rates in different currencies need the same basis before they are compared.`,
      answer,
      errors: keyed(rng, [
        err((sum * rate * days) / 36500, 'Used a year of 365 days.', 'For dollars the market uses 360 days, and the question says so.'),
        err((sum * rate) / 100, 'Took interest for a whole year.', `The deposit runs for ${days} days only.`),
        err((sum * rate) / 400, 'Took a quarter of a year.', `${days} days of 360 are ${toDecimals((days / 360) * 100, 1)}% of the year.`),
        err((sum * rate * (360 - days)) / 36000, 'Counted the days that are left in the year.', 'Interest runs while the money is with the bank.'),
      ]),
    };
  }, 40),
  check: (q) => ((grab(q, /places \$ (\d+) million/) * 1e6 * (percents(q)[0] as number)) / 100) * (grab(q, /for (\d+) days/) / 360),
});

const reserveFree = figureTemplate({
  id: 'R11.rate-a-bank-abroad-can-offer',
  conceptId: 'c4',
  difficulty: 'complex',
  format: PERCENT,
  build: patiently((rng) => {
    const keep = rng.pick([4, 5, 6, 8, 10]);
    const home = rng.pick([3.8, 4.2, 4.5, 4.75, 5.04, 5.4]);
    const fee = rng.pick([0.08, 0.1, 0.12]);
    const answer = ((home + fee) / (100 - keep)) * 100;
    if (Math.abs((answer * 100) % 1 - 0.5) < 0.05) return null;
    const land = pickCountry(rng);
    return {
      text: `Banks in ${land} pay ${toDecimals(home, 2)}% on deposits of their own currency. They must keep ${keep}% of each deposit with the central bank, without interest, and pay ${toDecimals(fee, 2)}% of the whole deposit a year for deposit insurance. A bank abroad takes deposits in the same currency. It has no such duties. Up to which rate can it pay depositors, if its cost for each unit of money that it can lend is to be no higher than that of a bank in ${land}?`,
      conventions: ['All other costs are equal.'],
      hints: ['The home bank pays on 100. How much of it can it lend?'],
      working: [
        { title: 'Cost on a deposit of 100', text: `${toDecimals(home, 2)} + ${toDecimals(fee, 2)} = ${toDecimals(home + fee, 2)}` },
        { title: 'Money that can be lent', text: `100 - ${keep} = ${100 - keep}` },
        { title: 'Cost of lendable money', text: `${toDecimals(home + fee, 2)} ÷ ${100 - keep} = ${toDecimals(answer, 2)}%` },
      ],
      explanation: `${toDecimals(answer, 2)}%. Between ${toDecimals(home, 2)}% and this rate both sides gain: depositors get more than at home, and the bank abroad pays less for its funds than its rivals. This is one reason why currencies are held on deposit outside their own country.`,
      answer,
      errors: keyed(rng, [
        err(home + fee, 'Left out the reserve at the central bank.', `The home bank pays on 100 but can lend only ${100 - keep}.`),
        err((home / (100 - keep)) * 100, 'Left out the insurance.', 'It is a cost of the deposit as well.'),
        err((home + fee) * (1 - keep / 100), 'Multiplied by the part that can be lent.', 'The same cost is spread over less money, so the rate goes up.'),
        err((home / (100 - keep)) * 100 + fee, 'Spread the interest over the lendable part, but not the insurance.', 'The insurance too is paid on the whole deposit.'),
        err(home + keep / 10, 'Added a part of the reserve to the rate.', 'A reserve is no cost by itself. It makes the rest dearer.'),
      ]),
    };
  }, 40),
  check: (q) => {
    const [home = NaN, keep = NaN, fee = NaN] = percents(q);
    return (home + fee) / (1 - keep / 100);
  },
});

const boundedNote = figureTemplate({
  id: 'R11.half-year-interest-on-a-note-with-bounds',
  conceptId: 'c5',
  difficulty: 'medium',
  format: DOLLARS,
  build: patiently((rng) => {
    const size = rng.step(20, 120, 10) * 1_000_000;
    const margin = rng.pick([0.6, 0.8, 1, 1.2]);
    const [low, high] = rng.pick([[4, 7], [4.5, 6.5], [4, 6], [3.5, 5.5]] as const);
    const kind = rng.pick(['low', 'high', 'free'] as const);
    const ref = kind === 'low' ? tidy(low - margin - rng.pick([0.4, 0.6, 0.8])) : kind === 'high' ? tidy(high - margin + rng.pick([0.4, 0.6, 0.8])) : tidy((low + high) / 2 - margin + rng.pick([-0.4, 0.2, 0.4]));
    const sum = tidy(ref + margin);
    const paid = Math.min(high, Math.max(low, sum));
    const answer = tidy((size * paid) / 200);
    if (ref <= 1) return null;
    const half = (r: number) => tidy((size * r) / 200);
    return {
      text: `A shipping company has issued floating rate notes of $ ${size / 1_000_000} million. Every half-year the interest is set at the reference rate plus ${toDecimals(margin, 1)}% a year, but never below ${toDecimals(low, 1)}% and never above ${toDecimals(high, 1)}% a year. For the coming half-year the reference rate is ${toDecimals(ref, 1)}%. How much interest is due for this half-year?`,
      conventions: ['A half-year counts as half of a year.'],
      hints: ['Add the margin first. Then ask whether a bound cuts in.'],
      working: [
        { title: 'Rate', text: `${toDecimals(ref, 1)} + ${toDecimals(margin, 1)} = ${toDecimals(sum, 1)}%${paid === sum ? ', within the bounds' : `, so the bound of ${toDecimals(paid, 1)}% holds`}` },
        { title: 'Half a year', text: `${usd(size)} × ${toDecimals(paid, 1)}% ÷ 2 = ${usd(answer)}` },
      ],
      explanation: `${usd(answer)}. The lower bound protects the investor and the upper one the issuer. Notes with both are known as mini-max notes. The bounds hold for the whole coupon, with the margin in it.`,
      answer,
      errors: keyed(rng, [
        paid === sum ? err(half(low), 'Paid the lower bound.', 'It holds only when reference rate and margin together are smaller.') : err(half(sum), 'Overlooked the bound.', `The coupon may not go ${paid === low ? 'below' : 'above'} ${toDecimals(paid, 1)}%.`),
        err(half(Math.min(high, Math.max(low, ref)) === paid ? ref : Math.min(high, Math.max(low, ref))), 'Left out the margin.', 'The margin is a part of the coupon.'),
        err(half(paid + margin), 'Added the margin a second time.', 'It is already in the coupon.'),
        err(half(paid === high ? low : high), 'Took the other bound.', `Reference rate and margin give ${toDecimals(sum, 1)}%.`),
        err(half(paid) * 2, 'Took a whole year.', 'Interest is set and paid for half a year.'),
      ]),
    };
  }, 60),
  check: (q) => {
    const [margin = NaN, low = NaN, high = NaN, ref = NaN] = percents(q);
    return (grab(q, /notes of \$ (\d+) million/) * 1e6 * Math.max(low, Math.min(high, margin + ref))) / 200;
  },
});

// ---------------------------------------------------------------- c7: current account

const ROWS = {
  goods: 'Goods', services: 'Services', income: 'Interest, dividends and wages', gifts: 'Money sent home by workers, and gifts',
  direct: 'Direct investment', funds: 'Shares and bonds bought by funds', loans: 'Loans taken and repaid',
} as const;
type RowKey = keyof typeof ROWS;
const net = (q: McqQuestion, k: RowKey): number => { const r = rowsOf(q).find((x) => x[0] === ROWS[k]); return readCell(r?.[1]) - readCell(r?.[2]); };
const currentOf = signedFigure({
  id: 'R11.balance-on-current-account',
  conceptId: 'c7',
  difficulty: 'medium',
  format: BALANCE,
  build: patiently((rng) => {
    const goods = rng.int(180, 460);
    const x: Record<RowKey, [number, number]> = {
      goods: [goods, goods + rng.int(-70, 190)],
      services: [rng.int(90, 330), rng.int(60, 200)],
      income: [rng.int(15, 50), rng.int(30, 90)],
      gifts: [rng.int(30, 130), rng.int(4, 14)],
      direct: [rng.int(25, 80), rng.int(8, 24)],
      funds: [rng.int(150, 320), rng.int(140, 310)],
      loans: [rng.int(60, 140), rng.int(40, 120)],
    };
    const d = (k: RowKey) => x[k][0] - x[k][1];
    const answer = currentAccount({ goods: d('goods'), services: d('services'), primary: d('income'), secondary: d('gifts') });
    if (Math.abs(answer) < 6 || Math.abs(answer) > 120 || (answer > 0) !== rng.bool()) return null;
    return {
      text: `The table shows the payments of ${pickCountry(rng)} with the rest of the world in one year. What is the balance on current account?`,
      tables: [table(['Item ($ billion)', 'Received', 'Paid'], (Object.keys(ROWS) as RowKey[]).map((k) => [ROWS[k], cellOf(x[k][0]), cellOf(x[k][1])]))],
      hints: ['Which lines change claims and debts? They belong to the other side.'],
      working: [
        { title: 'Net figures', text: `Goods ${cellOf(d('goods'))}, services ${cellOf(d('services'))}, income ${cellOf(d('income'))}, transfers ${cellOf(d('gifts'))}` },
        { title: 'Current account', text: `${chain([d('goods'), d('services'), d('income'), d('gifts')])} = ${cellOf(answer)}` },
      ],
      explanation: `${balance(answer)}. The current account shows trade in goods and services, income and transfers. Direct investment, purchases of funds and loans change what the country owns and owes. They stand on the capital side.`,
      answer,
      errors: keyed(rng, [
        err(d('goods') + d('services'), 'Stopped after goods and services.', 'Income and transfers belong to the current account too.'),
        err(answer + d('direct'), 'Counted direct investment as income.', 'It creates a claim of foreigners and stands on the capital side.'),
        err(answer - d('gifts'), 'Left out the money sent home.', 'It is a transfer without a return, so it belongs to the current account.'),
        err(d('goods'), 'Took the balance of trade for the current account.', 'It is only the first part of it.'),
        err(answer + d('direct') + d('funds') + d('loans'), 'Added up the whole table.', 'This is the balance before the change of reserves.'),
      ], 3),
    };
  }, 200),
  check: (q) => net(q, 'goods') + net(q, 'services') + net(q, 'income') + net(q, 'gifts'),
});

// ---------------------------------------------------------------- c8: reserves

const cover = figureTemplate({
  id: 'R11.months-of-imports-covered',
  conceptId: 'c8',
  difficulty: 'easy',
  format: MONTHS,
  build: patiently((rng) => {
    const imports = rng.step(120, 720, 12);
    const exports = Math.round(imports * rng.pick([0.7, 0.75, 0.8, 1.2]));
    const reserves = rng.int(Math.ceil(imports * 0.25), Math.floor(imports * 0.95));
    const answer = monthsOfImports(reserves, imports);
    const frac = (answer * 10) % 1;
    if (Math.abs(frac - 0.5) < 0.06) return null;
    return {
      text: `${pickCountry(rng)} holds foreign exchange reserves of ${bn(reserves)}. Last year it imported goods for ${bn(imports)} and exported goods for ${bn(exports)}. For how many months of imports do the reserves last?`,
      conventions: ['Go by the imports of goods of last year, spread evenly.'],
      hints: ['What does the country import in one month?'],
      working: [
        { title: 'Imports of a month', text: `${imports} ÷ 12 = ${bn(imports / 12)}` },
        { title: 'Cover', text: `${reserves} ÷ ${tidy(imports / 12)} = ${toDecimals(answer, 1)} months` },
      ],
      explanation: `${toDecimals(answer, 1)} months. An old rule of thumb asks for at least three months. It says nothing about foreign loans that fall due soon, and these are compared with the reserves as well.`,
      answer,
      errors: keyed(rng, [
        err(monthsOfImports(reserves, exports), 'Used the exports.', 'The reserves are to pay for imports.'),
        err((reserves / Math.abs(imports - exports)), 'Divided by the gap in trade.', 'The measure asks how long all imports could be paid without any income.'),
        err((reserves / imports) * 10, 'Took ten months for a year.', 'A year has twelve.'),
        err(imports / reserves, 'Divided the wrong way round.', 'Reserves are divided by the imports of a month.'),
        err(monthsOfImports(reserves, imports + exports), 'Used imports and exports together.', 'Only imports have to be paid.'),
      ]),
    };
  }, 30),
  check: (q) => {
    const [r = NaN, m = NaN] = dollarsIn(q.prompt.text);
    return r / (m / 12);
  },
});

const reservesMove = signedFigure({
  id: 'R11.change-of-the-reserves',
  conceptId: 'c8',
  difficulty: 'medium',
  format: RESERVES,
  build: patiently((rng) => {
    const current = rng.int(-48, 30);
    const direct = rng.int(12, 45);
    const funds = rng.int(-28, 32);
    const loans = rng.int(-12, 24);
    const missed = rng.pick([-1, 1]) * rng.int(2, 7);
    const capital = direct + funds + loans;
    const answer = reserveChange({ current, capital, errors: missed });
    if (Math.abs(current) < 5 || Math.abs(funds) < 4 || Math.abs(loans) < 3 || Math.abs(answer) < 4 || Math.abs(capital) < 5 || (answer > 0) !== rng.bool(0.55)) return null;
    return {
      text: `For one year the balance of payments of ${pickCountry(rng)} shows, in billions of dollars: current account ${cellOf(current)}, net direct investment ${cellOf(direct)}, net purchases of shares and bonds by foreigners ${cellOf(funds)}, net loans and deposits from abroad ${cellOf(loans)}, errors and omissions ${cellOf(missed)}. How did the reserves of the central bank change through these payments?`,
      conventions: ['A plus is an inflow into the country and a minus an outflow.'],
      hints: ['Add up all that came in and went out. What remains must have gone into the reserves, or come out of them.'],
      working: [
        { title: 'Capital side', text: `${chain([direct, funds, loans])} = ${cellOf(capital)}` },
        { title: 'Before the reserves', text: `${chain([current, capital, missed])} = ${cellOf(answer)}` },
      ],
      explanation: `${RESERVES.text(answer)}. ${answer > 0 ? 'More foreign money came in than went out, and the central bank took up the rest.' : 'More went out than came in, and the central bank paid the gap out of its reserves.'} In the table itself the change of reserves stands with the opposite sign, so that all lines add up to zero.`,
      answer,
      errors: keyed(rng, [
        err(-answer, 'Copied the sign that the reserves have in the table.', 'There a rise carries a minus, as foreign exchange is bought like an import.'),
        err(answer - missed, 'Left out errors and omissions.', 'The money has moved, although nobody can say in which line.'),
        err(capital + missed, 'Left out the current account.', 'It is a part of all payments.'),
        err(current + direct + missed, 'Counted direct investment only.', 'Purchases of funds and loans bring or take foreign money as well.'),
        err(answer - 2 * missed, 'Subtracted errors and omissions with the wrong sign.', 'They are added with the sign that they carry.'),
      ], 3),
    };
  }, 100),
  check: (q) => (/: (current account .+)\. How/.exec(q.prompt.text)?.[1] ?? '').split(', ').reduce((s, x) => s + readCell(/−?[\d,.]+$/.exec(x)?.[0]), 0),
});

const plusMinus: FigureFormat = { dp: 0, signed: true, text: (n) => `${n < 0 ? 'Minus' : 'Plus'} ${bn(n)}` };
const missing = signedFigure({
  id: 'R11.errors-and-omissions',
  conceptId: 'c8',
  difficulty: 'complex',
  format: plusMinus,
  build: patiently((rng) => {
    const current = rng.int(-55, 25);
    const capital = rng.int(-12, 70);
    const start = rng.int(180, 640);
    const price = rng.pick([-1, 1]) * rng.int(5, 24);
    const missed = rng.pick([-1, 1]) * rng.int(3, 14);
    const deals = current + capital + missed;
    const end = start + deals + price;
    if (Math.abs(current) < 6 || Math.abs(capital) < 6 || Math.abs(deals) < 3 || Math.abs(price) === Math.abs(missed)) return null;
    return {
      text: `The reserves of ${pickCountry(rng)} stood at ${bn(start)} at the beginning of the year and at ${bn(end)} at its end. Of this change, a ${price > 0 ? 'gain' : 'loss'} of ${bn(price)} came from prices of gold and bonds and from exchange rates. In the year the current account was ${cellOf(current)} and the capital and financial account, without the reserves, ${cellOf(capital)} (both in billions of dollars, a plus for an inflow). What are the errors and omissions?`,
      conventions: ['The balance of payments counts transactions only, and not changes in value.'],
      hints: ['How much of the change came from payments? How much do the two accounts explain?'],
      working: [
        { title: 'Change through payments', text: `${unitsText(end, 0)} - ${unitsText(start, 0)} ${price > 0 ? '-' : '+'} ${Math.abs(price)} = ${cellOf(deals)}` },
        { title: 'Explained by the accounts', text: `${chain([current, capital])} = ${cellOf(current + capital)}` },
        { title: 'Not explained', text: `${cellOf(deals)} less ${cellOf(current + capital)} = ${cellOf(missed)}` },
      ],
      explanation: `${plusMinus.text(missed)}. ${missed > 0 ? 'More money came in than the books explain, perhaps investment or export money that was reported late.' : 'More money left than the books explain, perhaps capital that went abroad unreported.'}`,
      answer: errorsAndOmissions({ current, capital, reserves: deals }),
      errors: keyed(rng, [
        err(end - start - current - capital, 'Counted the change in value as a payment.', 'Dearer or cheaper gold is no transaction. Take it out first.'),
        err(-missed, 'Turned the sign round.', 'Errors are what is lacking to get from the two accounts to the change of reserves.'),
        err(deals - capital, 'Left out the current account.', 'Both accounts explain a part of the change.'),
        err(end - start + price - current - capital, 'Took the change in value off with the wrong sign.', 'A gain is subtracted from the change, and a loss is added.'),
        err(current + capital, 'Took the sum of the two accounts for the errors.', 'It has to be compared with the change of reserves.'),
      ], 3),
    };
  }, 60),
  check: (q) => {
    const t = q.prompt.text;
    const [a = NaN, b = NaN, v = NaN] = dollarsIn(t);
    const [c, k] = [/current account was (−?\d+)/, /reserves, (−?\d+)/].map((re) => readCell(re.exec(t)?.[1])) as [number, number];
    return b - a - (/a gain of/.test(t) ? v : -v) - c - k;
  },
});

const wanted = figureTemplate({
  id: 'R11.capital-needed-for-safe-reserves',
  conceptId: 'c8',
  difficulty: 'complex',
  format: BILLION,
  build: patiently((rng) => {
    const month = rng.int(12, 48);
    const growth = rng.pick([5, 10, 20, 25]);
    const next = tidy(month * 12 * (1 + growth / 100));
    const target = rng.int(5, 9);
    const reserves = Math.round(month * (target - rng.pick([1, 1.5, 2])));
    const gap = rng.int(8, 45);
    const goal = tidy((next / 12) * target);
    const answer = tidy(goal - reserves + gap);
    if (!Number.isInteger(next) || !Number.isInteger(goal) || goal <= reserves) return null;
    const old = month * target;
    return {
      text: `${pickCountry(rng)} imported goods for ${bn(month * 12)} this year and expects ${growth}% more next year. Its reserves are ${bn(reserves)}. At the end of next year they are to cover ${target} months of next year’s imports. For next year it expects a current account deficit of ${bn(gap)}. How much capital must it draw from abroad, net, in the year?`,
      conventions: ['Errors and omissions are nil. Nothing in the reserves changes in value.'],
      hints: ['Capital from abroad has two tasks here. Which ones?'],
      working: [
        { title: 'Reserves wanted', text: `${bn(month * 12)} × ${tidy(1 + growth / 100)} ÷ 12 × ${target} = ${bn(goal)}` },
        { title: 'Rise of the reserves', text: `${unitsText(goal, 0)} - ${reserves} = ${bn(goal - reserves)}` },
        { title: 'Capital', text: `${tidy(goal - reserves)} + ${gap} = ${bn(answer)}` },
      ],
      explanation: `${bn(answer)}. The first ${bn(gap)} only pay for the deficit. What comes on top goes into the reserves. Whether such a plan is wise depends on the kind of capital: reserves that rest on short deposits can vanish with them.`,
      answer,
      errors: keyed(rng, [
        err(goal - reserves, 'Left out the deficit.', 'The deficit uses up capital before any of it can reach the reserves.'),
        err(old - reserves + gap, 'Used the imports of this year.', `The cover is asked for next year’s imports, which are ${growth}% higher.`),
        err(goal - reserves - gap, 'Subtracted the deficit.', 'A deficit takes foreign money away, so more of it is needed.'),
        err(goal + gap, 'Forgot the reserves that are there.', 'Only the rise has to be brought in.'),
        err(gap, 'Paid for the deficit only.', 'Then the reserves would stay where they are.'),
      ], 3),
    };
  }, 200),
  check: (q) => {
    const [imports = NaN, reserves = NaN, gap = NaN] = dollarsIn(q.prompt.text);
    const months = grab(q, /cover (\d+) months/);
    return (imports * (100 + (percents(q)[0] as number)) * months) / 1200 - reserves + gap;
  },
});

export const figureTemplates: Template[] = [quota, sdrInterest, basket, deposit, reserveFree, boundedNote, currentOf, cover, reservesMove, missing, wanted].map((t) => twoMarks(t as Template));
