/** A48.d1 and A48.d3: two firms form a new one, with ledger accounts of the old firm, and with capitals in the new ratio. */
import { byNetAssets, resultOfSale } from '@/engine/accounting/firmSale';
import { ratioText, shareOut } from '@/engine/accounting/partnership';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import {
  account, after, agrees, asked, at, balanceSheet, clean, grab, grid, inr, money, num, only, part, partnersAccount, people, pickFirm, plus, r2, ratioIn, row, step, sheetFigure, sum, unitsFor, whole,
} from './A46.kit';

const unitOf = unitsFor('A48');
const OLD = [[3, 2], [2, 1], [3, 1], [5, 3], [1, 1]] as const;
const NEWCO = 'New Firm';

// ---------------------------------------------------------------- d1

function buildClosing(rng: Rng): DeskSheet | null {
  const names = people(rng, 4) as [string, string, string, string];
  const [a, b, c, d] = names;
  const o = [...rng.pick(OLD)] as number[];
  const reserve = sum(o) * rng.step(3000, 7000, 1000);
  const [plant, stock, debtors, prov, van, bank, owed] = [rng.step(90_000, 1_50_000, 5000), rng.step(40_000, 80_000, 5000), rng.step(40_000, 70_000, 5000), rng.step(2000, 5000, 1000), rng.step(18_000, 36_000, 2000), rng.step(12_000, 30_000, 1000), rng.step(30_000, 60_000, 5000)];
  const all = plant + stock + debtors - prov + van + bank - owed - reserve;
  const first = Math.round((all * rng.pick([0.5, 0.55, 0.6])) / 5000) * 5000;
  const capital = [first, all - first];
  const [plant2, stock2, good] = [plant + rng.step(5000, 25_000, 5000), stock - rng.step(2000, 8000, 1000), rng.step(15_000, 40_000, 5000)];
  const [cost, van2] = [rng.step(2000, 6000, 500), van - rng.step(2000, 6000, 1000)];
  const price = byNetAssets([plant2, stock2, debtors - prov, good], [owed]);
  const profit = resultOfSale({ assets: plant + stock + debtors + van, provisions: prov, liabilities: owed, consideration: price, otherAssets: van2, expenses: cost });
  if (profit < 5000 || profit % sum(o) !== 0) return null;
  const [res, gain] = [shareOut(reserve, o), shareOut(profit, o)];
  // The partner with the van, and the money that is left in the bank: it is divided in the old ratio.
  const left = bank - cost;
  const cash = shareOut(left, o);
  const moved = [0, 1].map((i) => at(capital, i) + at(res, i) + at(gain, i) - (i === 0 ? van2 : 0) - at(cash, i));
  if (!clean(...res, ...gain, ...cash, ...moved) || Math.abs(sum(moved) - price) > 1e-6) return null;

  return {
    prompt: {
      text: `${a} and ${b} are partners in ${pickFirm(rng)} and share profits ${ratioText(o)}. On 31 March 2026 their firm and the firm of ${c} and ${d} are merged into a new firm. The balance sheet of ${a} and ${b} is given below. These terms are agreed for it:\n- The new firm takes machinery at ${inr(plant2)}, stock at ${inr(stock2)}, debtors subject to the same provision, and the creditors.\n- Goodwill, which is not in the books, is taken at ${inr(good)}.\n- The new firm does not want the van. ${a} takes it over at ${inr(van2)}.\n- The bank balance stays with the old firm. It pays the expenses of realisation of ${inr(cost)}. The partners take the money that is left in their profit-sharing ratio.\n- The consideration is settled by capital accounts in the new firm.\n\nPrepare (a) the Realisation Account, (b) the partners’ capital accounts and (c) the account of the new firm.`,
      tables: [asked(balanceSheet(`Balance sheet of ${a} and ${b} on 31 March 2026`, [['Creditors', owed], ['General reserve', reserve], [`Capital: ${a}`, at(capital, 0)], [`Capital: ${b}`, at(capital, 1)]], [['Bank', bank], [`Debtors ${num(debtors)} less provision ${num(prov)}`, debtors - prov], ['Stock', stock], ['Machinery', plant], ['Van', van]]))],
    },
    conventions: ['Capitals fluctuate.', 'Nothing is owed between the two firms.'],
    checkpoints: [
      money('price', 'Consideration', price, 'Agreed values of what the new firm takes, goodwill too, less the debts.'),
      money('profit', 'Profit on realisation', profit, 'What comes for the assets, less their net book values and the expenses.', (x) => (x.price ?? 0) + van2 + owed + prov - plant - stock - debtors - van - cost),
      money('first', `Capital of ${a} moved to the new firm`, at(moved, 0), 'Reserve and profit are added. The van and the money are taken out.', (x) => at(capital, 0) + at(res, 0) + part(x.profit ?? 0, o, 0) - van2 - at(cash, 0)),
      money('second', `Capital of ${b} moved to the new firm`, at(moved, 1), 'Together the two amounts settle the consideration.', (x) => (x.price ?? 0) - (x.first ?? 0)),
    ],
    answer: [
      {
        text: '**(a)**',
        tables: [account('Realisation Account', ['₹'], [['To Machinery', plant], ['To Stock', stock], ['To Debtors', debtors], ['To Van', van], ['To Bank, expenses', cost], [`To Capital: ${a}, profit`, at(gain, 0)], [`To Capital: ${b}, profit`, at(gain, 1)]], [
          ['By Provision for doubtful debts', prov], ['By Creditors', owed], [`By ${NEWCO}, consideration`, price], [`By Capital: ${a}, van`, van2],
        ])],
      },
      {
        text: '**(b)**',
        tables: [partnersAccount('Partners’ Capital Accounts (₹)', [a, b], [
          row('To Realisation, van', only(0, van2, 2)), row('To Bank', cash), row(`To ${NEWCO}`, moved),
        ], [row('By Balance b/d', capital), row('By General reserve', res), row('By Realisation, profit', gain)], false)],
      },
      { text: '**(c)**', tables: [account(`${NEWCO} Account`, ['₹'], [['To Realisation', price]], [[`By Capital: ${a}`, at(moved, 0)], [`By Capital: ${b}`, at(moved, 1)]])] },
      {
        text: [
          '**Working notes**',
          `1. Consideration: ${inr(plant2)} + ${inr(stock2)} + ${inr(debtors - prov)} + ${inr(good)} − ${inr(owed)} = ${inr(price)}.`,
          `2. Profit on realisation: ${inr(price)} + ${inr(van2)} + ${inr(owed)} + ${inr(prov)} − ${inr(plant + stock + debtors + van)} − ${inr(cost)} = ${inr(profit)}, shared ${ratioText(o)}.`,
          `3. Money left in the bank: ${inr(bank)} − ${inr(cost)} = ${inr(left)}, shared ${ratioText(o)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Consideration of ${inr(price)} at agreed values, goodwill included`),
      step(1, 'Assets debited at book value, the van too, and the provision credited'),
      step(1, `Van credited at ${inr(van2)} against ${a}`),
      step(1, `Expenses debited, and the profit of ${inr(profit)} divided in the old ratio`),
      step(1, 'General reserve divided in the old ratio, and not carried to the new firm'),
      step(1, `Money of ${inr(left)} left in the bank paid out to the partners`),
      step(1, `Account of the new firm closed, both sides at ${inr(price)}`),
    ],
    watch: [
      'The Realisation Account holds book values on the debit side. The agreed values appear only inside the consideration.',
      'Bank is not moved to realisation, because the new firm does not take it.',
      'No goodwill account is needed in the old books. Goodwill reaches the partners through the profit on realisation.',
    ],
  };
}

function verifyClosing(s: DeskSheet): boolean {
  const f = (l: string) => sheetFigure(s, l);
  const [x, y] = /^(\w+) and (\w+)/.exec(s.prompt.text)?.slice(1) ?? [];
  const net = (s.prompt.tables?.[0]?.rows ?? []).find((r) => r[2]?.startsWith('Debtors'))?.[3] ?? '';
  const debts = Number(net.replace(/,/g, ''));
  const o = ratioIn(s);
  const terms = [after(s, 'takes machinery at'), grab(s, /stock at ₹ ([\d,]+)/), after(s, 'the books, is taken at')];
  const [van, cost] = [after(s, 'takes it over at'), after(s, 'expenses of realisation of')];
  const price = sum(terms) + debts - f('Creditors');
  // The partners own what they owned before, plus the gain.
  const before = f(`Capital: ${x}`) + f(`Capital: ${y}`) + f('General reserve');
  const profit = price + van + f('Bank') - cost - before;
  const first = f(`Capital: ${x}`) + part(f('General reserve') + profit - f('Bank') + cost, o, 0) - van;
  return agrees(s, r2({ price, profit, first, second: price - first }));
}

export const closingUnit = unitOf(1, 'Closing the books of a merging firm', 'A Realisation Account, capital accounts and the account of the new firm', { build: buildClosing, verify: verifyClosing });

// ---------------------------------------------------------------- d3

const NEW4 = [[3, 2, 3, 2], [4, 3, 2, 1], [3, 3, 2, 2], [3, 2, 2, 1], [2, 1, 2, 1], [2, 2, 1, 1]] as const;
type Side = { plant: number; stock: number; debts: number; bank: number; owed: number };

function buildOpening(rng: Rng): DeskSheet | null {
  const names = people(rng, 4) as [string, string, string, string];
  const [o1, o2, neu] = [[...rng.pick(OLD)], [...rng.pick(OLD)], [...rng.pick(NEW4)]] as [number[], number[], number[]];
  const side = (): Side => ({ plant: rng.step(70_000, 1_40_000, 5000), stock: rng.step(30_000, 60_000, 5000), debts: rng.step(25_000, 50_000, 5000), bank: rng.step(8000, 20_000, 1000), owed: rng.step(20_000, 40_000, 5000) });
  const f: [Side, Side] = [side(), side()];
  const net = (x: Side) => x.plant + x.stock + x.debts + x.bank - x.owed;
  const cut = (x: number, k: number) => Math.round((x * k) / 5000) * 5000;
  const [k1, k2] = [cut(net(f[0]), rng.pick([0.5, 0.55, 0.6])), cut(net(f[1]), rng.pick([0.5, 0.55, 0.6]))];
  const capital = [k1, net(f[0]) - k1, k2, net(f[1]) - k2];
  const good = [sum(o1) * rng.step(4000, 9000, 1000), sum(o2) * rng.step(4000, 9000, 1000)];
  const [up, down] = [sum(o1) * rng.step(1000, 4000, 500), sum(o2) * rng.step(500, 2000, 500)];
  const owed = rng.step(3000, 9000, 1000);
  const gain = [...shareOut(at(good, 0) + up, o1), ...shareOut(at(good, 1) - down, o2)];
  const off = shareOut(sum(good), neu);
  const have = plus(plus(capital, gain), off, -1);
  const each = Math.round(sum(have) / sum(neu) / 1000) * 1000 + rng.step(-2000, 2000, 1000);
  const goal = neu.map((x) => x * each);
  const change = plus(goal, have, -1);
  const [cashIn, cashOut] = [sum(change.map((x) => Math.max(0, x))), sum(change.map((x) => Math.max(0, -x)))];
  const all = (k: keyof Side) => f[0][k] + f[1][k];
  const bank = all('bank') + cashIn - cashOut;
  if (!whole(...gain, ...off) || Math.min(...have, bank) < 5000 || Math.min(...change.map(Math.abs)) < 1000 || cashIn === 0 || cashOut === 0 || Math.max(...change.map(Math.abs)) > 50_000) return null;
  const total = all('plant') + up + all('stock') - down + all('debts') - owed + bank;
  const debts = all('owed') - owed;
  if (Math.abs(total - debts - sum(goal)) > 1e-6) return null;
  const [who] = [change.indexOf(Math.max(...change))];
  const line = (l: string, k: keyof Side): [string, string, string] => [l, num(f[0][k]), num(f[1][k])];

  return {
    prompt: {
      text: `${names[0]} and ${names[1]} share profits ${ratioText(o1)} in the First Firm. ${names[2]} and ${names[3]} share profits ${ratioText(o2)} in the Second Firm. On 1 April 2026 the firms merge. The partners will share profits ${ratioText(neu)}, in the order of their names. The new firm takes over everything in the table.\n- Goodwill is ${inr(at(good, 0))} for the First Firm and ${inr(at(good, 1))} for the Second Firm. It is raised in the old books, and it shall not appear in the books of the new firm.\n- Machinery of the First Firm is worth ${inr(up)} more than its book value, and stock of the Second Firm ${inr(down)} less.\n- The Second Firm owes ${inr(owed)} to the First Firm. The amount is in the figures of both.\n- The capital of the new firm shall be ${inr(sum(goal))}, held in the new ratio. The partners bring in or withdraw cash at once.\n\nPrepare (a) a statement of the partners’ capitals and (b) the balance sheet of the new firm after these entries.`,
      tables: [{
        caption: 'Balances on 31 March 2026 (₹)',
        head: ['Particulars', 'First Firm', 'Second Firm'],
        rows: [line('Machinery', 'plant'), line('Stock', 'stock'), line('Debtors', 'debts'), line('Bank', 'bank'), line('Creditors', 'owed'), ['Capital, first-named partner', num(at(capital, 0)), num(at(capital, 2))], ['Capital, second-named partner', num(at(capital, 1)), num(at(capital, 3))]],
      }],
    },
    conventions: ['Changes in value and goodwill are entered in the old books, in the old ratios.'],
    checkpoints: [
      money('before', `Capital of ${names[0]} moved from the old firm`, at(capital, 0) + at(gain, 0), 'The share of goodwill and of the change in value is added in the old ratio.'),
      money('have', `Capital of ${names[0]} after goodwill is written off`, at(have, 0), 'The goodwill of both firms goes out, in the new ratio.', (x) => (x.before ?? 0) - at(off, 0)),
      money('cash', `Cash brought in by ${names[who]}`, at(change, who), 'Compare the capital that is wanted with the one that is there.'),
      money('bank', 'Bank balance of the new firm', bank, 'Both old balances, and the cash of all four partners.'),
      money('total', 'Total of the balance sheet', total, 'New values count, and the debt between the firms has gone.', (x) => (x.bank ?? 0) + all('plant') + up + all('stock') - down + all('debts') - owed),
    ],
    answer: [
      {
        text: '**(a)**',
        tables: [grid('Statement of capitals (₹)', names, [
          ['Capital in the old firm', ...capital], ['Goodwill and change in value, old ratio', ...gain], ['Moved to the new firm', ...plus(capital, gain)],
          [`Goodwill written off, ${ratioText(neu)}`, ...off.map((x) => -x)], ['Capital that is there', ...have], ['Cash brought in, or withdrawn (−)', ...change], [`Capital, ${ratioText(neu)}`, ...goal],
        ])],
      },
      {
        text: '**(b)**',
        tables: [balanceSheet('Balance sheet of the new firm on 1 April 2026', [['Creditors', debts], ...names.map((x, i): [string, number] => [`Capital: ${x}`, at(goal, i)])], [['Bank', bank], ['Debtors', all('debts') - owed], ['Stock', all('stock') - down], ['Machinery', all('plant') + up]])],
      },
      {
        text: [
          '**Working notes**',
          `1. To be shared in the First Firm: ${inr(at(good, 0))} + ${inr(up)} = ${inr(at(good, 0) + up)}. In the Second Firm: ${inr(at(good, 1))} − ${inr(down)} = ${inr(at(good, 1) - down)}.`,
          `2. Goodwill written off: ${inr(at(good, 0))} + ${inr(at(good, 1))} = ${inr(sum(good))}.`,
          `3. Cash: ${inr(cashIn)} comes in and ${inr(cashOut)} goes out. Bank: ${inr(all('bank'))} + ${inr(cashIn)} − ${inr(cashOut)} = ${inr(bank)}.`,
          `4. Debt between the firms: debtors and creditors both fall by ${inr(owed)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `First Firm: ${inr(at(good, 0) + up)} divided ${ratioText(o1)}`),
      step(1, `Second Firm: ${inr(at(good, 1) - down)} divided ${ratioText(o2)}`),
      step(1, `Goodwill of ${inr(sum(good))} written off in the new ratio`),
      step(1, 'Capitals wanted found in the new ratio, and cash for each partner'),
      step(1, `Bank balance of ${inr(bank)} after the cash of the partners`),
      step(1, `Debt of ${inr(owed)} taken out of debtors and creditors`),
      step(1, `New values used, and both sides at ${inr(total)}`),
    ],
    watch: [
      'Two old ratios and one new ratio are in the question. Write beside each step which one you use.',
      'Goodwill must not appear in the balance sheet. If it does, step two of the capitals was forgotten.',
      'Cash brought in and withdrawn changes the bank balance as well as the capitals.',
    ],
  };
}

function verifyOpening(s: DeskSheet): boolean {
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const v = (i: number, c: number) => Number((rows[i]?.[c] ?? '').replace(/,/g, ''));
  const [o1, o2, neu] = [ratioIn(s, 0), ratioIn(s, 1), ratioIn(s, 2)];
  const [g1, g2] = [grab(s, /Goodwill is ₹ ([\d,]+)/), grab(s, /First Firm and ₹ ([\d,]+)/)];
  const [up, down, owed, wanted] = [after(s, 'First Firm is worth'), grab(s, /Second Firm ₹ ([\d,]+) less/), after(s, 'Second Firm owes'), after(s, 'capital of the new firm shall be')];
  const moved = [v(5, 1) + part(g1 + up, o1, 0), v(6, 1) + part(g1 + up, o1, 1), v(5, 2) + part(g2 - down, o2, 0), v(6, 2) + part(g2 - down, o2, 1)];
  const have = moved.map((x, i) => x - part(g1 + g2, neu, i));
  const cash = have.map((x, i) => part(wanted, neu, i) - x);
  // The bank takes the change of the whole capital.
  const bank = v(3, 1) + v(3, 2) + wanted - sum(have);
  return agrees(s, r2({ before: at(moved, 0), have: at(have, 0), cash: Math.max(...cash), bank, total: wanted + v(4, 1) + v(4, 2) - owed }));
}

export const openingUnit = unitOf(3, 'Capitals in the new ratio, and the first balance sheet', 'A statement of four capitals and the balance sheet of the new firm', { build: buildOpening, verify: verifyOpening });
