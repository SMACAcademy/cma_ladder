/** A54.d3, A54.d4 and A54.d5: managers' commission corrected, one rate of gross profit from units, and partners in charge of departments. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { simple } from './A55.kit';
import { yearly } from './A57.kit';
import { grid, pickChain, pickOffice, pickThree, rupeeHeads, total } from './A54.kit';
import { grab, money, statement } from './A60.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A54');
type N3 = [number, number, number];
const three = (f: (i: number) => number): N3 => [f(0), f(1), f(2)];

// ---------------------------------------------------------------- d3: commission corrected

const C = { shown: 'Profit shown, after commission' } as const;
const fromLine = (name: string) => `Stock of goods from ${name}`;

function buildCommission(rng: Rng): DeskSheet | null {
  const names = pickThree(rng);
  const rate = rng.pick([5, 10]);
  const [p, q] = [rng.pick([20, 25, 50]), rng.pick([20, 25, 30])];
  const r = rng.pick([60, 100].concat(p === 20 ? [25] : [20]));
  // Parts of the transfer price that are profit: cost plus p, q on the price, cost plus r.
  const share = [p / (100 + p), q / 100, r / (100 + r)] as const;
  const unit = [100 + p, 100, 100 + r] as const;
  const lot = (i: number) => unit[i]! * rng.int(Math.ceil(5000 / unit[i]!), Math.floor(24_000 / unit[i]!));
  /** held[i][j]: goods that department i sent, in the stock of department j. */
  const held = [[0, lot(0), lot(0)], [lot(1), 0, lot(1)], [lot(2), lot(2), 0]] as const;
  const inside = three((i) => total(held[i]!) * share[i]!);
  const before = three(() => rng.step(30_000, 90_000, 1000));
  const shown = three((i) => (before[i]! * (100 - rate)) / 100);
  const right = three((i) => before[i]! - inside[i]!);
  const after = three((i) => (right[i]! * (100 - rate)) / 100);
  const fall = (total(inside) * rate) / 100;
  if (new Set(before).size < 3 || right.some((x, i) => x < before[i]! * 0.5) || !clean(...inside, ...after, ...shown, ...right.map((x) => (x * rate) / 100), fall)) return null;
  const firm = pickOffice(rng);
  const heads = rupeeHeads(names);

  return {
    prompt: {
      text: `The three departments of ${firm} supply one another. ${names[0]} charges the others cost plus ${p}%. ${names[1]} charges a price that gives it a profit of ${q}% on that price. ${names[2]} charges cost plus ${r}%.\n\nEach manager gets a commission of ${rate}% of the profit of the department **before** charging the commission. The profits below were worked out without any reserve for goods that were still in the stock of another department on 31 March 2027.\n\nPrepare a statement of the correct profit of each department, before and after commission. By how much does the total commission fall?`,
      tables: [grid(heads, [[C.shown, shown], ...names.map((n, i) => [fromLine(n), held[i]!] as const)], 'Year ended 31 March 2027. Stocks of transferred goods stand at the transfer price')],
    },
    conventions: ['Unrealised profit is taken from the department that sent the goods.', 'The goods that a department passes on are not made from goods of the other two.', 'There were no such goods in the opening stocks.'],
    checkpoints: [
      money('first', `Unrealised profit of ${names[0]}`, inside[0], `Add up the goods from ${names[0]} in both other departments. The rate is on cost.`),
      money('second', `Unrealised profit of ${names[1]}`, inside[1], 'Here the rate is on the transfer price itself.'),
      money('third', `Unrealised profit of ${names[2]}`, inside[2], 'Read along the line of the goods, and not down the column of the department.'),
      money('after', `Correct profit of ${names[0]} after commission`, after[0], `The profit shown is ${100 - rate} parts of 100. Bring it back to 100 parts first.`, (own) => ((before[0] - (own.first ?? 0)) * (100 - rate)) / 100),
      money('fall', 'Fall in the total commission', fall, `Every rupee of profit taken out lowers the commission by ${rate} paise.`, (own) => (((own.first ?? 0) + (own.second ?? 0) + (own.third ?? 0)) * rate) / 100),
    ],
    answer: [
      {
        text: [
          '**Working notes: unrealised profit**',
          `- ${names[0]}: goods of ${num(total(held[0]))} × ${p} ÷ ${100 + p} = ${inr(inside[0])}`,
          `- ${names[1]}: goods of ${num(total(held[1]))} × ${q}% = ${inr(inside[1])}`,
          `- ${names[2]}: goods of ${num(total(held[2]))} × ${r} ÷ ${100 + r} = ${inr(inside[2])}`,
        ].join('\n'),
      },
      {
        text: '**Correct departmental profits**',
        tables: [
          statement(
            'Statement of correct profit, year ended 31 March 2027',
            [
              ['Profit shown, after commission', ...shown],
              [`Add: Commission charged (${rate} ÷ ${100 - rate})`, ...three((i) => before[i]! - shown[i]!)],
              ['Profit before commission', ...before],
              ['Less: Unrealised profit', ...three((i) => -inside[i]!)],
              ['**Correct profit before commission**', ...right],
              [`Less: Commission at ${rate}%`, ...three((i) => -(right[i]! * rate) / 100)],
              ['**Correct profit after commission**', ...after],
            ],
            heads,
          ),
        ],
      },
      { text: `Total commission falls from ${inr((total(before) * rate) / 100)} to ${inr((total(right) * rate) / 100)}, and so by **${inr(fall)}**. This is ${rate}% of the unrealised profit of ${inr(total(inside))}.` },
    ],
    guide: [
      step(1, 'Profits brought back to what they were before commission'),
      step(1, `Unrealised profit of ${names[0]} of ${inr(inside[0])}, at a rate on cost`),
      step(1, `Unrealised profit of ${names[1]} of ${inr(inside[1])}, at a rate on the price`),
      step(1, `Unrealised profit of ${names[2]} of ${inr(inside[2])}`),
      step(1, 'Each taken from the department that sent the goods'),
      step(1, `New commission at ${rate}% of the correct profits, and profits after it: ${after.map(num).join('; ')}`),
      step(1, `Fall in the total commission of ${inr(fall)}`),
    ],
    watch: [
      `Do not add ${rate}% of the profit shown. The commission was ${rate} parts for every ${100 - rate} parts that were left.`,
      'Take the profit from the sender, although the goods lie with another department.',
      `Two departments price on cost, and ${names[1]} on the transfer price. Read the terms of each one.`,
    ],
  };
}

function verifyCommission(s: DeskSheet): boolean {
  const cells = s.prompt.tables![0]!;
  const names = cells.head.slice(1).map((h) => h.replace(' ₹', ''));
  const goods = (i: number) => total([1, 2, 3].map((c) => figure(s, fromLine(names[i]!), c)));
  const at = (re: RegExp) => grab(s, re);
  const plus = [...s.prompt.text.matchAll(/cost plus (\d+)%/g)].map((m) => Number(m[1]));
  const first = goods(0) - goods(0) / (1 + plus[0]! / 100);
  const third = goods(2) - goods(2) / (1 + plus[1]! / 100);
  const second = (goods(1) * at(/profit of (\d+)% on that price/)) / 100;
  const keep = 1 - at(/commission of (\d+)%/) / 100;
  // Profit after commission falls by the part that the manager does not bear.
  return agrees(s, { first, second, third, after: figure(s, C.shown, 1) - first * keep, fall: (first + second + third) * (1 - keep) });
}

export const commissionUnit = unitOf(3, 'Managers’ commission corrected', 'Unrealised profit of three departments, and profit before and after commission', { build: buildCommission, verify: verifyCommission });

// ---------------------------------------------------------------- d4: one rate of gross profit, from units

const U = { open: 'Stock on 1 April 2026 (units)', bought: 'Purchases (units)', sold: 'Sales (units)', price: 'Selling price of a unit (₹)' } as const;

function buildUnits(rng: Rng): DeskSheet | null {
  const names = pickThree(rng);
  const g = rng.pick([20, 25, 30, 40]);
  const price = rng.shuffle([rng.step(40, 80, 20), rng.step(100, 140, 20), rng.step(160, 240, 20)]) as N3;
  const each = three((i) => (price[i]! * (100 - g)) / 100);
  const [open, bought] = [three(() => rng.step(60, 200, 10)), three(() => rng.step(500, 1400, 50))];
  const close = three(() => rng.step(50, 220, 10));
  const lost = rng.step(10, 40, 5);
  const sold = three((i) => open[i]! + bought[i]! - close[i]! - (i === 2 ? lost : 0));
  const value = total(three((i) => bought[i]! * price[i]!));
  const cost = (value * (100 - g)) / 100;
  const at = (units: N3, p: N3) => three((i) => units[i]! * p[i]!);
  const [openV, boughtV, soldV, closeV] = [at(open, each), at(bought, each), at(sold, price), at(close, each)];
  const lostV = lost * each[2];
  const gross = three((i) => (soldV[i]! * g) / 100);
  if (!clean(...each, ...gross, lostV) || open.some((x, i) => x === close[i]) || new Set(bought).size < 3 || lostV < 500) return null;
  const heads = rupeeHeads(names);
  const firm = pickOffice(rng);

  return {
    prompt: {
      text: `${firm} bought goods for its three departments in the year ended 31 March 2027 and paid ${inr(cost)} for all of them. The cost of each department was not recorded. The rate of gross profit on sales is the same in all three.\n\nIn the ${names[2]} department ${lost} units were ruined by water. They were not insured and cannot be sold.\n\nPrepare the **Departmental Trading Account**, with a working note for the cost of a unit in each department.`,
      tables: [grid(names, [[U.open, open], [U.bought, bought], [U.sold, sold], [U.price, price]])],
    },
    conventions: ['Selling prices did not change in the year. A unit of the opening stock had cost the same as one bought in the year.', 'The ruined units are taken out of the Trading Account at cost, and charged to the General Profit and Loss Account.', 'The closing stock is made up of the units that should be left.'],
    checkpoints: [
      money('value', 'Units bought, valued at selling price', value, 'Take the units bought, as the cost that you know belongs to them.'),
      money('cost', `Cost of the purchases of ${names[0]}`, boughtV[0], 'Compare the total cost with the figure before. The same rate holds for each department.', (own) => (bought[0] * price[0] * cost) / (own.value ?? 0)),
      money('stock', `Closing stock of ${names[0]}`, closeV[0], 'Find the units left, and value them at the cost of a unit.', (own) => ((own.cost ?? 0) * close[0]) / bought[0]),
      money('gross', 'Gross profit of the three departments together', total(gross), 'Apply the common rate to the sales.', (own) => total(soldV) * (1 - cost / (own.value ?? 0))),
    ],
    answer: [
      {
        text: [
          '**Working note 1: rate of gross profit**',
          `Units bought at selling price: ${three((i) => bought[i]! * price[i]!).map(num).join(' + ')} = ${inr(value)}.`,
          `Gross profit in them: ${num(value)} − ${num(cost)} = ${inr(value - cost)}, which is ${g}% of the selling price.`,
          '',
          '**Working note 2: cost of a unit and closing stock**',
          ...names.map((n, i) => `- ${n}: ${num(price[i]!)} × ${100 - g}% = ${inr(each[i]!)}. Units left: ${num(open[i]!)} + ${num(bought[i]!)} − ${num(sold[i]!)}${i === 2 ? ` − ${lost}` : ''} = ${num(close[i]!)}, at cost ${inr(closeV[i]!)}.`),
          `- Units ruined: ${lost} × ${num(each[2])} = ${inr(lostV)}.`,
        ].join('\n'),
      },
      {
        text: `**Books of ${firm}**`,
        tables: [yearly('Departmental Trading Account, year ended 31 March 2027', heads, [['To Opening Stock', ...openV], ['To Purchases', ...boughtV], ['To Gross profit c/d', ...gross]], [['By Sales', ...soldV], ['By Goods ruined, to General Profit and Loss A/c', 0, 0, lostV], ['By Closing Stock', ...closeV]])],
      },
      { text: `Check: gross profit is ${g}% of sales in each column. The total is ${inr(total(gross))} on sales of ${inr(total(soldV))}.` },
    ],
    guide: [
      step(1, `Units bought valued at selling price: ${inr(value)}`),
      step(1, `Common rate of gross profit of ${g}% on sales`),
      step(1, `Cost of a unit: ${each.map(num).join('; ')}`),
      step(1, 'Units left in each department, after the units ruined'),
      step(1, `Opening and closing stock at cost, and ruined goods of ${inr(lostV)} on the credit side`),
      step(1, 'Sales at selling price, and purchases at cost, of each department'),
      step(1, `Gross profits: ${gross.map(num).join('; ')}`),
    ],
    watch: [
      'Do not compare the cost of purchases with the sales of the year. Units sold and units bought are not the same goods.',
      'Do not value the stock at an average cost of all units. Each department has its own cost of a unit.',
      `The ${lost} ruined units are neither sold nor in stock. Without a credit for them the gross profit of ${names[2]} would be too low.`,
    ],
  };
}

function verifyUnits(s: DeskSheet): boolean {
  const [open, bought, sold, price] = Object.values(U).map((l) => [1, 2, 3].map((c) => figure(s, l, c)) as N3) as [N3, N3, N3, N3];
  const cost = grab(s, /paid ₹ ([\d,]+)/);
  const lost = grab(s, /department (\d+) units were ruined/);
  const value = bought[0] * price[0] + bought[1] * price[1] + bought[2] * price[2];
  const k = cost / value;
  const left = three((i) => open[i]! + bought[i]! - sold[i]! - (i === 2 ? lost : 0));
  // Sales less the cost of units that went out to customers.
  const used = total(three((i) => (open[i]! + bought[i]! - left[i]! - (i === 2 ? lost : 0)) * price[i]! * k));
  return agrees(s, { value, cost: bought[0] * price[0] * k, stock: left[0] * price[0] * k, gross: total(three((i) => sold[i]! * price[i]!)) - used });
}

export const unitsUnit = unitOf(4, 'One rate of gross profit in all departments', 'Departmental Trading Account from units and one total cost', { build: buildUnits, verify: verifyUnits });

// ---------------------------------------------------------------- d5: partners in charge

const R = { profit: 'Net profit of the department', open: 'Goods from the other department in its opening stock', close: 'Goods from the other department in its closing stock' } as const;
const WHO = ['Partner P', 'Partner Q', 'Partner R'] as const;

function buildPartners(rng: Rng): DeskSheet | null {
  const names = pickChain(rng);
  const own = rng.pick([50, 60, 75]);
  const ratio = rng.pick([[2, 1, 1], [3, 2, 1], [2, 2, 1], [5, 3, 2]] as const);
  const p = rng.pick([20, 25, 50]);
  const profit = three(() => rng.step(40_000, 1_20_000, 1000));
  const lot = () => (100 + p) * rng.int(Math.ceil(8000 / (100 + p)), Math.floor(36_000 / (100 + p)));
  const [open, close]: [N3, N3] = [[0, lot(), 0], [0, lot(), 0]];
  const inside = (x: number) => (x * p) / (100 + p);
  const [r0, r1] = [inside(open[1]), inside(close[1])];
  const general = rng.step(16_000, 48_000, 1000);
  const net = total(profit) + r0 - r1 - general;
  const firsts = three((i) => (profit[i]! * own) / 100);
  const rest = net - total(firsts);
  const parts = three((i) => (rest * ratio[i]!) / total(ratio));
  const shares = three((i) => firsts[i]! + parts[i]!);
  if (rest < 12_000 || Math.abs(r1 - r0) < 800 || new Set(profit).size < 3 || !clean(r0, r1, ...firsts, ...parts)) return null;
  const firm = pickOffice(rng);

  return {
    prompt: {
      text: `P, Q and R are partners in ${firm}. P runs the ${names[0]} department, Q the ${names[1]} department and R the ${names[2]} department. Each partner first gets ${own}% of the net profit of the department that the partner runs. What is then left of the profit of the firm is shared by P, Q and R as ${ratio.join(' : ')}.\n\n${names[0]} supplies ${names[1]} at cost plus ${p}%. No reserve for unrealised profit has been entered in the departmental results below. General expenses of ${inr(general)} have not been charged to any department.\n\nPrepare the General Profit and Loss Account and the Profit and Loss Appropriation Account for the year ended 31 March 2027.`,
      tables: [grid(rupeeHeads(names), [[R.profit, profit], [R.open, open], [R.close, close]], 'Stocks of transferred goods stand at the transfer price')],
    },
    conventions: [`The first shares are ${own}% of the departmental profits as shown, before any reserve.`, 'The rate of profit on transfers was the same in the year before.', `${names[1]} passes nothing on to ${names[2]} that contains goods from ${names[0]}.`],
    checkpoints: [
      money('reserve', 'Reserve needed on the closing stock', r1, 'The rate is on cost, and the stock stands at the transfer price.'),
      money('net', 'Net profit of the firm', net, 'Add the three results and the opening reserve. Deduct the closing reserve and the general expenses.', (o) => total(profit) + r0 - (o.reserve ?? 0) - general),
      money('rest', 'Profit left after the first shares', rest, `Take ${own}% of the three departmental profits from the net profit of the firm.`, (o) => (o.net ?? 0) - total(firsts)),
      money('share', 'Total share of Q', shares[1], 'Q has a first share and a part of what is left.', (o) => firsts[1] + ((o.rest ?? 0) * ratio[1]) / total(ratio)),
    ],
    answer: [
      {
        text: [
          '**Working notes**',
          `Unrealised profit in the closing stock: ${num(close[1])} × ${p} ÷ ${100 + p} = ${inr(r1)}. In the opening stock: ${num(open[1])} × ${p} ÷ ${100 + p} = ${inr(r0)}.`,
          `First shares, ${own}%: P ${inr(firsts[0])}, Q ${inr(firsts[1])}, R ${inr(firsts[2])}, in all ${inr(total(firsts))}.`,
          `Left to be shared: ${num(net)} − ${num(total(firsts))} = ${inr(rest)}.`,
        ].join('\n'),
      },
      {
        text: `**Books of ${firm}**`,
        tables: [
          simple('General Profit and Loss Account, year ended 31 March 2027', [['To General expenses', general], ['To Stock Reserve A/c, on closing stock', r1], ['To Net profit, to Appropriation A/c', net]], [...names.map((n, i) => [`By Net profit, ${n}`, profit[i]!] as [string, number]), ['By Stock Reserve A/c, on opening stock', r0]]),
          simple('Profit and Loss Appropriation Account, year ended 31 March 2027', [...WHO.map((w, i) => [`To ${w}, ${own}% of ${names[i]}`, firsts[i]!] as [string, number]), ...WHO.map((w, i) => [`To ${w}, ${ratio[i]}/${total(ratio)} of the rest`, parts[i]!] as [string, number])], [['By Net profit from General Profit and Loss A/c', net]]),
          statement('Total shares of the partners', [['First share', ...firsts], ['Share of the rest', ...parts], ['**Total**', ...shares]], ['P ₹', 'Q ₹', 'R ₹']),
        ],
      },
    ],
    guide: [
      step(1, `Closing reserve of ${inr(r1)}, found as a rate on cost`),
      step(1, `Opening reserve of ${inr(r0)}, credited`),
      step(1, 'Departmental profits and general expenses entered in the General Profit and Loss Account'),
      step(1, `Net profit of the firm of ${inr(net)}`),
      step(1, `First shares: ${firsts.map(num).join('; ')}`),
      step(1, `Rest of ${inr(rest)} shared as ${ratio.join(' : ')}`),
      step(1, `Total shares: ${shares.map(num).join('; ')}`),
    ],
    watch: [
      'Enter the reserves and the general expenses before the profit is shared. They lower what is left for all three.',
      `The goods lie with ${names[1]}, but the profit in them was made by ${names[0]}, at a rate on its cost.`,
      `The first shares do not depend on the reserve here, as they are taken on the results shown.`,
    ],
  };
}

function verifyPartners(s: DeskSheet): boolean {
  const profit = [1, 2, 3].map((c) => figure(s, R.profit, c)) as N3;
  const own = grab(s, /first gets (\d+)%/) / 100;
  const k = 1 - 1 / (1 + grab(s, /cost plus (\d+)%/) / 100);
  const ratio = (/P, Q and R as ([\d :]+)\./.exec(s.prompt.text)?.[1] ?? '').split(':').map(Number) as N3;
  const reserve = figure(s, R.close, 2) * k;
  const burden = grab(s, /General expenses of ₹ ([\d,]+)/) + reserve - figure(s, R.open, 2) * k;
  const rest = total(profit) * (1 - own) - burden;
  return agrees(s, { reserve, net: total(profit) - burden, rest, share: profit[1] * own + (rest * ratio[1]) / total(ratio) });
}

export const partnersUnit = unitOf(5, 'Partners in charge of departments', 'Stock reserves, the net profit of the firm and its appropriation', { build: buildPartners, verify: verifyPartners });
