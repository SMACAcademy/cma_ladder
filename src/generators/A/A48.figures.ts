/**
 * A48 figure templates: shares in the new firm, what each business is worth, closing the old books, goodwill of two firms,
 * capitals in the new ratio, debts between the firms, and the opening balance sheet.
 */
import { byNetAssets, goodwillOrReserve, goodwillThroughCapitals, resultOfSale } from '@/engine/accounting/firmSale';
import type { Rng } from '../rng';
import type { Template } from '../api';
import type { McqQuestion } from '@/content/types';
import { amounts, at, err, figure, grab, part, partnerRows, people, pick3, r, ratioText, ratiosIn, rows, sum, val, whole, wording } from './A46.shared';

const OLD = [[3, 2], [2, 1], [3, 1], [5, 3], [4, 3], [1, 1]] as const;
const NEW = [[4, 3, 2, 1], [3, 3, 2, 2], [3, 2, 2, 1], [5, 3, 3, 1], [3, 2, 3, 2], [4, 2, 3, 1]] as const;
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const fr = (n: number, d: number): string => `${n / gcd(n, d)}/${d / gcd(n, d)}`;
/** 'Asha and Bala share profits 3:2 in one firm, and Charu and Deepa 2:1 in another.' */
const two = (n: readonly string[], a: readonly number[], b: readonly number[]): string =>
  `${n[0]} and ${n[1]} share profits ${ratioText(a)} in one firm, and ${n[2]} and ${n[3]} share ${ratioText(b)} in another.`;
const NAMES4 = /^(\w+) and (\w+) share .*?, and (\w+) and (\w+) share/;
const names4 = (q: McqQuestion): string[] => [...(NAMES4.exec(q.prompt.text) ?? [])].slice(1);
const rowsOf = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
const nums = (q: McqQuestion, c = 1): number[] => rowsOf(q).map((x) => Number((x[c] ?? '').replace(/[^\d]/g, '')));

// ---------------------------------------------------------------- c1

const share = wording(['A48.share-in-the-new-firm', 'c1', 'easy'], (rng) => {
  const n = people(rng, 4);
  const [a, b] = [rng.pick(OLD), rng.pick(OLD)];
  const [x, y] = rng.pick([[3, 2], [2, 3], [2, 1], [1, 2], [3, 1], [4, 3]] as const);
  const who = rng.int(0, 3);
  const [group, inside] = who < 2 ? [x, a] : [y, b];
  const old = at(inside, who % 2);
  const [d, e] = [x + y, sum(inside)];
  const right = fr(group * old, d * e);
  return {
    text: `${two(n, a, b)} The two firms merge. The partners of the first firm together get ${fr(x, d)} of the profits of the new firm, and those of the second firm ${fr(y, d)}. Within each group the old ratio is kept. What is the share of ${n[who]} in the new firm?`,
    hints: ['Take the part of the group first, and then the part of the partner in it.'],
    working: [['Part of the group', fr(group, d)], [`Part of ${n[who]} in the group`, fr(old, e)], ['Share in the new firm', `${fr(group, d)} × ${fr(old, e)} = ${right}`]],
    explanation: `${n[who]} has ${right} of the profits of the new firm.`,
    correct: right,
    errors: [
      err(fr(old, e), 'Kept the share of the old firm.', 'The old partners as a group now have only a part of the profits.', true),
      err(fr(old, 2 * e), 'Gave each firm one half.', `The first group has ${fr(x, d)} and the second ${fr(y, d)}.`),
      err(fr(group * (e - old), d * e), 'Took the share of the other partner of the group.', `The part of ${n[who]} in the group is ${old} out of ${e}.`),
      err(fr((d - group) * old, d * e), 'Used the part of the other group.', `The group of ${n[who]} has ${fr(group, d)}.`),
      err(fr(group, 2 * d), 'Divided the part of the group equally.', `Within the group the ratio is ${ratioText(inside)}.`),
    ].filter((v, i, all) => v.value !== right && all.findIndex((w) => w.value === v.value) === i),
  };
}, (q) => {
  const who = names4(q).indexOf(/share of (\w+) in the new firm/.exec(q.prompt.text)?.[1] ?? '');
  const inside = ratiosIn(q)[who < 2 ? 0 : 1] ?? [];
  const f = [...q.prompt.text.matchAll(/(\d)\/(\d)/g)][who < 2 ? 0 : 1] ?? [];
  return fr(Number(f[1]) * at(inside, who % 2), Number(f[2]) * sum(inside));
});

// ---------------------------------------------------------------- c2: what a business is worth

const NOT = 'not taken over';
const worth = figure(['A48.consideration-at-agreed-values', 'c2', 'easy'], (rng) => {
  const [plant, stock, debts, owed] = [rng.step(80_000, 1_60_000, 5000), rng.step(40_000, 80_000, 5000), rng.step(30_000, 70_000, 5000), rng.step(25_000, 60_000, 5000)];
  const [plant2, stock2, debts2] = [plant + rng.step(5000, 30_000, 5000), stock - rng.step(2000, 8000, 1000), debts - rng.step(1000, 5000, 1000)];
  const good = rng.step(10_000, 40_000, 5000);
  const bank = rng.step(5000, 20_000, 1000);
  const right = byNetAssets([plant2, stock2, debts2, good], [owed]);
  return {
    text: 'A firm merges with another firm. The new firm takes over its business as shown. What is the consideration for this firm?',
    tables: [{ head: ['Particulars', 'In the books', 'Agreed value'], rows: [['Machinery', r(plant), r(plant2)], ['Stock', r(stock), r(stock2)], ['Debtors', r(debts), r(debts2)], ['Goodwill', 'not recorded', r(good)], ['Bank', r(bank), NOT], ['Creditors', r(owed), r(owed)]] }],
    hints: ['Only what the new firm takes counts, and only at the value it agreed to.'],
    working: [['Assets taken over', [plant2, stock2, debts2, good].map(r).join(' + ')], ['Together', r(right + owed)], ['Less creditors', `${r(right + owed)} − ${r(owed)} = ${r(right)}`]],
    explanation: `The consideration is ${r(right)}: agreed values of the assets taken over less the debts taken over.`,
    answer: right,
    errors: [
      err(plant + stock + debts + good - owed, 'Used the values in the books.', 'The two sides agreed on other values.', true),
      err(right + bank, 'Added the bank balance.', 'It stays with the old firm.'),
      err(right - good, 'Left out the goodwill.', 'The new firm pays for it although it was not recorded.'),
      err(right + owed, 'Forgot the creditors.', 'The new firm has to pay them, so it pays less for the business.'),
    ],
  };
}, (q) => byNetAssets(['Machinery', 'Stock', 'Debtors', 'Goodwill'].map((l) => val(q, l, 2)), [val(q, 'Creditors', 2)]));

const trader = figure(['A48.capital-credited-to-a-sole-trader', 'c2', 'medium'], (rng) => {
  const n = people(rng, 1)[0] as string;
  const [stock, debts, van, owed] = [rng.step(40_000, 90_000, 10_000), rng.step(30_000, 60_000, 10_000), rng.step(40_000, 80_000, 5000), rng.step(15_000, 40_000, 5000)];
  const [less, bad] = [rng.pick([5, 10, 15, 20]), rng.pick([5, 10])];
  const good = rng.step(10_000, 30_000, 5000);
  const [lost, kept] = [(stock * less) / 100, (debts * bad) / 100];
  const book = stock + debts + van - owed;
  const right = book - lost - kept + good;
  if (!whole(lost, kept) || lost === kept) return null;
  return {
    text: `${n} carries on a business alone. A partnership firm absorbs it and takes ${n} in as a partner. The firm takes all that is shown below: stock at ${less}% below its book value, debtors subject to a provision of ${bad}%, and the rest at book value. Goodwill of the business of ${n} is agreed at ${r(good)}. With what amount is the capital account of ${n} credited?`,
    tables: [rows([['Stock', stock], ['Debtors', debts], ['Van', van], ['Creditors', owed]], `Books of ${n}`)],
    hints: ['The new partner is paid with a capital account in place of money.'],
    working: [
      ['Stock', `${r(stock)} − ${less}% = ${r(stock - lost)}`],
      ['Debtors', `${r(debts)} − ${bad}% = ${r(debts - kept)}`],
      ['Van and goodwill', `${r(van)} + ${r(good)} = ${r(van + good)}`],
      ['Less creditors', `${r(right + owed)} − ${r(owed)} = ${r(right)}`],
    ],
    explanation: `The capital of ${n} in the firm is ${r(right)}, the agreed value of what comes into the firm.`,
    answer: right,
    errors: [
      err(book + good, 'Took stock and debtors at book value.', 'The firm accepts them only at lower values.', true),
      err(right - good, 'Left out the goodwill.', 'It was agreed as a part of the value.'),
      err(right + kept, 'Forgot the provision.', 'The firm expects to lose this part of the debtors.'),
      err(right + lost, 'Forgot the fall in the value of the stock.', 'The agreed value counts.'),
      err(right + owed, 'Forgot the creditors.', 'The firm takes them over too.'),
    ],
  };
}, (q) => {
  const [less = NaN, bad = NaN] = [...q.prompt.text.matchAll(/(\d+)%/g)].map((m) => Number(m[1]));
  return val(q, 'Stock') * (1 - less / 100) + val(q, 'Debtors') * (1 - bad / 100) + val(q, 'Van') - val(q, 'Creditors') + grab(q, /agreed at ₹ ([\d,]+)/);
});

// ---------------------------------------------------------------- c3: closing the old books

const L = { assets: 'Assets taken over, book value', prov: 'Provision for doubtful debts', debts: 'Creditors taken over, book value', inv: 'Investments, book value (not taken over)' } as const;
function oldFirm(rng: Rng) {
  const [assets, prov, debts, inv] = [rng.step(2_00_000, 3_50_000, 10_000), rng.step(2000, 8000, 1000), rng.step(40_000, 90_000, 5000), rng.step(20_000, 50_000, 5000)];
  const cost = rng.step(2000, 7000, 500);
  const value = inv + rng.pick([-1, 1]) * rng.step(1000, 6000, 1000);
  return { assets, prov, debts, inv, cost, value, table: rows([[L.assets, assets], [L.prov, prov], [L.debts, debts], [L.inv, inv]]) };
}

const result = figure(['A48.result-for-the-old-firm', 'c3', 'medium'], (rng) => {
  const f = oldFirm(rng);
  const net = f.assets - f.prov - f.debts;
  const price = net + rng.pick([-1, 1, 1]) * rng.step(10_000, 40_000, 1000);
  const res = resultOfSale({ assets: f.assets + f.inv, provisions: f.prov, liabilities: f.debts, consideration: price, otherAssets: f.value, expenses: f.cost });
  const [right, s] = [Math.abs(res), Math.sign(res)];
  if (right < 4000) return null;
  const word = s > 0 ? 'profit' : 'loss';
  return {
    text: `A firm merges with another one. The new firm pays ${r(price)} for what it takes over. The old firm sells its investments for ${r(f.value)} and pays expenses of ${r(f.cost)} for the realisation. What is the ${word} on realisation in the books of the old firm?`,
    tables: [f.table],
    hints: ['Put the book values on the debit side and what comes for them on the credit side.'],
    working: [
      ['Credit side', `${r(f.prov)} + ${r(f.debts)} + ${r(price)} + ${r(f.value)} = ${r(f.prov + f.debts + price + f.value)}`],
      ['Debit side', `${r(f.assets)} + ${r(f.inv)} + ${r(f.cost)} = ${r(f.assets + f.inv + f.cost)}`],
      [s > 0 ? 'Profit' : 'Loss', r(right)],
    ],
    explanation: `The ${word} is ${r(right)}. It goes to the capital accounts of the old partners in their old ratio.`,
    answer: right,
    errors: [
      err(Math.abs(res - f.prov), 'Left out the provision.', 'It reduces the book value of the debtors.', true),
      err(Math.abs(res + f.cost), 'Left out the expenses.', 'The old firm pays them, so they lower the result.'),
      err(Math.abs(res - f.value), 'Forgot the money for the investments.', 'They are sold by the old firm, and the money is its own.'),
      err(Math.abs(res + f.inv - f.value), 'Kept the investments out of the account.', 'Gain or loss on them belongs to the realisation too.'),
      err(Math.abs(res - 2 * f.prov), 'Debited the provision.', 'A provision stands on the credit side.'),
    ],
  };
}, (q) => {
  const [price = NaN, value = NaN, cost = NaN] = amounts(q);
  return Math.abs(price + value - cost - (val(q, L.assets) - val(q, L.prov) - val(q, L.debts) + val(q, L.inv)));
});

const backwards = figure(['A48.consideration-from-the-result', 'c3', 'complex'], (rng) => {
  const f = oldFirm(rng);
  const s = rng.pick([1, -1]);
  const res = s * rng.step(8000, 30_000, 1000);
  const word = s > 0 ? 'profit' : 'loss';
  const net = f.assets + f.inv - f.prov - f.debts;
  const right = net + res + f.cost - f.value;
  const n = people(rng, 1)[0] as string;
  return {
    text: `A firm merged with another one. ${n}, a partner, took over the investments at ${r(f.value)}. The firm paid ${r(f.cost)} for expenses of realisation. The capital accounts of the partners were ${s > 0 ? 'credited' : 'debited'} with a ${word} on realisation of ${r(Math.abs(res))}. What was the consideration paid by the new firm?`,
    tables: [f.table],
    hints: ['Write the Realisation Account with every figure that you know. One figure is missing on the credit side.'],
    working: [
      ['Debit side without the result', `${r(f.assets)} + ${r(f.inv)} + ${r(f.cost)} = ${r(f.assets + f.inv + f.cost)}`],
      ['Credit side that is known', `${r(f.prov)} + ${r(f.debts)} + ${r(f.value)} = ${r(f.prov + f.debts + f.value)}`],
      ['Consideration', `${r(f.assets + f.inv + f.cost)} ${s > 0 ? '+' : '−'} ${r(Math.abs(res))} − ${r(f.prov + f.debts + f.value)} = ${r(right)}`],
    ],
    explanation: `The new firm paid ${r(right)}. With it the two sides of the Realisation Account agree.`,
    answer: right,
    errors: [
      err(right - 2 * res, `Turned the ${word} round.`, s > 0 ? 'A profit means that more came in than went out.' : 'A loss means that less came in than went out.', true),
      err(right + f.value, 'Left out the investments taken by the partner.', 'Their agreed value is credited too.'),
      err(right - f.cost, 'Left out the expenses.', 'They are debited, so the consideration has to cover them.'),
      err(right + f.prov, 'Left out the provision.', 'It is on the credit side.'),
    ],
  };
}, (q) => {
  const [value = NaN, cost = NaN, res = NaN] = amounts(q);
  return val(q, L.assets) - val(q, L.prov) - val(q, L.debts) + val(q, L.inv) - value + cost + (q.prompt.text.includes('credited') ? res : -res);
});

// ---------------------------------------------------------------- c4: goodwill

const credited = figure(['A48.goodwill-credited-in-the-old-firm', 'c4', 'easy'], (rng) => {
  const n = people(rng, 4);
  const [a, b, neu] = [rng.pick(OLD), rng.pick(OLD), rng.pick(NEW)];
  const who = rng.int(0, 1);
  const [one, other] = [sum(a) * sum(neu) * rng.step(500, 1500, 100), sum(b) * rng.step(4000, 9000, 500)];
  const right = part(one, a, who);
  const pair = [at(neu, 0), at(neu, 1)];
  if (at(pair, 0) * a[1] === at(pair, 1) * a[0]) return null;
  return {
    text: `${two(n, a, b)} The firms merge, and all four will share profits ${ratioText(neu)}. Goodwill is agreed at ${r(one)} for the first firm and ${r(other)} for the second. Each firm raises its goodwill in its own books before the merger. With what amount is ${n[who]} credited?`,
    hints: ['Who earned this goodwill, and in what ratio did they share?'],
    working: [['Goodwill of the first firm', r(one)], [`Share of ${n[who]}`, `${r(one)} × ${at(a, who)}/${sum(a)} = ${r(right)}`]],
    explanation: `${n[who]} is credited with ${r(right)}. The goodwill was built up under the old ratio, so the old ratio divides it.`,
    answer: right,
    errors: [
      err(part(one, pair, who), 'Used the new ratio of the two partners.', 'The new ratio counts for profits after the merger.', true),
      err(part(one + other, neu, who), 'Shared the goodwill of both firms in the new ratio.', 'This is the amount to be written off later, if goodwill shall not stay in the books.'),
      err(part(one, neu, who), 'Shared the goodwill among all four partners.', `${n[2]} and ${n[3]} had no part in the first firm.`),
      err(one / 2, 'Divided it equally.', `The old ratio is ${ratioText(a)}.`),
      err(part(one, a, 1 - who), 'Took the share of the other partner.', `The part of ${n[who]} is ${at(a, who)} out of ${sum(a)}.`),
    ],
  };
}, (q) => part(grab(q, /agreed at ₹ ([\d,]+)/), ratiosIn(q)[0] ?? [], names4(q).indexOf(/is (\w+) credited/.exec(q.prompt.text)?.[1] ?? '')));

const effect = (x: number) => `${x > 0 ? 'Credit' : 'Debit'} of ${r(Math.abs(x))}`;
const net = wording(['A48.goodwill-of-both-firms-written-off', 'c4', 'complex'], (rng) => {
  const n = people(rng, 4);
  const [a, b, neu] = [rng.pick(OLD), rng.pick(OLD), rng.pick(NEW)];
  const who = rng.int(0, 3);
  const [one, other] = [sum(a) * rng.step(4000, 9000, 500), sum(b) * rng.step(4000, 9000, 500)];
  const raised = [part(one, a, 0), part(one, a, 1), part(other, b, 0), part(other, b, 1)];
  const nets = goodwillThroughCapitals(raised, neu);
  const right = at(nets, who);
  const off = part(one + other, neu, who);
  if (!whole(off, right) || Math.abs(right) < 500) return null;
  const mine = who < 2 ? one : other;
  return {
    text: `${two(n, a, b)} The firms merge, and all four will share profits ${ratioText(neu)}. Goodwill is agreed at ${r(one)} for the first firm and ${r(other)} for the second. It is raised in the old books and written off at once in the new firm. What is the net effect on the capital of ${n[who]}?`,
    hints: ['Credit in the old ratio of the partner’s firm, debit in the new ratio of all four.'],
    working: [
      ['Credited in the old firm', `${r(mine)}, share of ${n[who]}: ${r(at(raised, who))}`],
      ['Written off in the new firm', `${r(one + other)} × ${at(neu, who)}/${sum(neu)} = ${r(off)}`],
      ['Net effect', effect(right)],
    ],
    explanation: `${effect(right)}. ${right > 0 ? 'The partner brings in more goodwill than the new share of profits uses up.' : 'The new share of profits is worth more goodwill than the partner brings in.'}`,
    correct: effect(right),
    errors: [
      err(effect(-right), 'Exchanged the two sides.', 'Raising goodwill credits a partner; writing it off debits.', true),
      err(effect(at(raised, who)), 'Stopped after the first step.', 'The goodwill does not stay in the books of the new firm.'),
      err(effect(-off), 'Looked at the writing off only.', 'The partner was credited in the old firm before.'),
    ],
  };
}, (q) => {
  const [a = [], b = [], neu = []] = ratiosIn(q);
  const [x = NaN, y = NaN] = amounts(q);
  const who = names4(q).indexOf(/capital of (\w+)\?/.exec(q.prompt.text)?.[1] ?? '');
  return effect(Math.round(part(who < 2 ? x : y, who < 2 ? a : b, who % 2) - part(x + y, neu, who)));
});

const balancing = wording(['A48.goodwill-or-reserve-in-the-new-books', 'c4', 'medium'], (rng) => {
  const [a1, a2] = [rng.step(1_20_000, 2_00_000, 5000), rng.step(80_000, 1_50_000, 5000)];
  const [d1, d2] = [rng.step(20_000, 50_000, 5000), rng.step(15_000, 40_000, 5000)];
  const worthOf = byNetAssets([a1, a2], [d1, d2]);
  const s = rng.pick([1, -1]);
  const gap = s * rng.step(6000, 24_000, 1000);
  const paid = worthOf + gap;
  const c1 = Math.round((paid * 0.6) / 1000) * 1000;
  const label = (x: number) => `${x > 0 ? 'Goodwill' : 'Capital reserve'} of ${r(Math.abs(x))}`;
  const right = label(goodwillOrReserve(paid, worthOf));
  return {
    text: `Two firms merge. The new firm records what it takes over at the values below. The partners agree that the capital accounts in the new firm shall be ${r(c1)} in all for those of the first firm and ${r(paid - c1)} for those of the second. Which balance has to be recorded besides?`,
    tables: [{ head: ['Particulars', 'First firm', 'Second firm'], rows: [['Assets', r(a1), r(a2)], ['Creditors', r(d1), r(d2)]] }],
    hints: ['Compare the capitals with the net assets that come in for them.'],
    working: [['Net assets', `${r(a1)} + ${r(a2)} − ${r(d1)} − ${r(d2)} = ${r(worthOf)}`], ['Capitals', r(paid)], ['Difference', right]],
    explanation: `${right}. ${s > 0 ? 'The capitals are higher than the net assets, so something more was paid for.' : 'The capitals are lower than the net assets, so a part of these has no owner’s account yet.'}`,
    correct: right,
    errors: [
      err(label(-gap), 'Exchanged the two cases.', 'Goodwill arises when more is given than the net assets are worth, and a reserve when less is given.', true),
      err(label(paid - a1 - a2), 'Forgot the creditors.', 'The new firm takes them over, and they reduce the net assets.'),
      err(label(gap - d2), 'Mixed up the two columns.', 'All assets and all creditors of both firms have to be counted.'),
      err('No further balance', 'Overlooked the difference.', 'Without a further balance the two sides would not agree.'),
    ].filter((e) => e.value !== right),
  };
}, (q) => {
  const [x = NaN, y = NaN] = amounts(q);
  const gap = x + y - (val(q, 'Assets') + val(q, 'Assets', 2) - val(q, 'Creditors') - val(q, 'Creditors', 2));
  return `${gap > 0 ? 'Goodwill' : 'Capital reserve'} of ${r(Math.abs(gap))}`;
});

// ---------------------------------------------------------------- c5: capitals

const M = { cap: 'Capital in the last balance sheet', res: 'General reserve of the firm', good: 'Goodwill agreed, not recorded so far', loss: 'Loss on revaluation of the firm', van: 'Van taken over by the partner' } as const;
const moved = figure(['A48.capital-moved-to-the-new-firm', 'c5', 'medium'], (rng) => {
  const n = people(rng, 2);
  const o = rng.pick(OLD);
  const who = rng.int(0, 1);
  const so = sum(o);
  const [cap, res, good, loss, van] = [rng.step(80_000, 1_60_000, 5000), so * rng.step(2000, 5000, 500), so * rng.step(3000, 8000, 500), so * rng.step(500, 1500, 500), rng.step(8000, 24_000, 1000)];
  const mine = part(res + good - loss, o, who);
  const right = cap + mine - van;
  if (mine === van) return null;
  return {
    text: `${n[0]} and ${n[1]} share profits ${ratioText(o)}. Their firm merges with another one. Goodwill and new values are entered in the old books first. The table shows figures of the firm, and the capital of ${n[who]}, who also takes over a van that the new firm does not want. What amount is moved to the capital account of ${n[who]} in the new firm?`,
    tables: [rows([[M.cap, cap], [M.res, res], [M.good, good], [M.loss, loss], [M.van, van]])],
    hints: ['Three figures belong to both partners, and two to one of them.'],
    working: [
      ['Items of the firm', `${r(res)} + ${r(good)} − ${r(loss)} = ${r(res + good - loss)}`],
      [`Share of ${n[who]}`, `${r(res + good - loss)} × ${at(o, who)}/${so} = ${r(mine)}`],
      ['Capital moved', `${r(cap)} + ${r(mine)} − ${r(van)} = ${r(right)}`],
    ],
    explanation: `${r(right)} is moved. Reserve, goodwill and revaluation are shared ${ratioText(o)}, and the van is charged to ${n[who]} alone.`,
    answer: right,
    errors: [
      err(cap + mine, 'Forgot the van.', 'It is paid for with a part of the capital.', true),
      err(cap + (res + good - loss) - van, 'Credited the partner with the whole of the firm’s items.', `Only ${at(o, who)}/${so} belongs to ${n[who]}.`),
      err(right + 2 * part(loss, o, who), 'Added the loss on revaluation.', 'A loss lowers the capitals.'),
      err(right - part(good, o, who), 'Left out the goodwill.', 'It is a gain of the old partners.'),
      err(right - part(res, o, who), 'Left out the reserve.', 'It is undivided profit of the old partners.'),
      err(cap - van, 'Took the old capital less the van.', 'Reserve, goodwill and revaluation were not entered.'),
    ],
  };
}, (q) => {
  const who = [...(/^(\w+) and (\w+)/.exec(q.prompt.text) ?? [])].slice(1).indexOf(/capital account of (\w+) in/.exec(q.prompt.text)?.[1] ?? '');
  return val(q, M.cap) + part(val(q, M.res) + val(q, M.good) - val(q, M.loss), ratiosIn(q)[0] ?? [], who) - val(q, M.van);
});

const cashText = (x: number) => `${x > 0 ? 'Brings in' : 'Withdraws'} ${r(Math.abs(x))}`;
const fixedTotal = wording(['A48.cash-to-reach-the-agreed-capital', 'c5', 'medium'], (rng) => {
  const n = people(rng, 4);
  const neu = rng.pick(NEW);
  const each = rng.step(20_000, 50_000, 2000);
  const have = neu.map((x) => x * each + rng.pick([-1, 1]) * rng.step(3000, 15_000, 1000));
  const who = rng.int(0, 3);
  const goal = each * at(neu, who);
  const right = goal - at(have, who);
  return {
    text: `Two firms merge. The four partners will share profits ${ratioText(neu)} in the order of the table. The capital of the new firm shall be ${r(each * sum(neu))}, held in this ratio. What does ${n[who]} do?`,
    tables: [partnerRows(n, ['Capital moved from the old firm'], [have])],
    conventions: ['Differences are settled in cash.'],
    hints: ['What should the capital be? What is there already?'],
    working: [['Capital wanted', `${r(each * sum(neu))} × ${at(neu, who)}/${sum(neu)} = ${r(goal)}`], ['Already there', r(at(have, who))], ['Difference', cashText(right)]],
    explanation: `${n[who]}: ${cashText(right).toLowerCase()}. After that the capital is ${r(goal)}.`,
    correct: cashText(right),
    errors: [
      err(cashText(-right), 'Exchanged the two directions.', right > 0 ? 'The capital is smaller than it should be, so money has to come in.' : 'The capital is larger than it should be, so money can go out.', true),
      err(cashText((each * sum(neu)) / 4 - at(have, who)), 'Divided the capital equally.', `The ratio is ${ratioText(neu)}.`),
      err(cashText(part(sum(have), neu, who) - at(have, who)), 'Divided the capital that is there already.', 'The partners agreed on another total.'),
      err('Neither brings in nor withdraws cash', 'Left the capital as it is.', 'The capitals shall stand in the profit ratio.'),
    ],
  };
}, (q) => {
  const who = rowsOf(q).findIndex((x) => x[0] === /does (\w+) do/.exec(q.prompt.text)?.[1]);
  return cashText(Math.round(part(amounts(q)[0] ?? NaN, ratiosIn(q)[0] ?? [], who) - at(nums(q), who)));
});

const highest = figure(['A48.cash-when-nobody-withdraws', 'c5', 'complex'], (rng) => {
  const n = people(rng, 3);
  const neu = pick3(rng);
  const units = rng.shuffle([rng.step(20_000, 26_000, 1000), rng.step(27_000, 33_000, 1000), rng.step(34_000, 42_000, 1000)]);
  const have = units.map((u, i) => u * at(neu, i));
  const top = Math.max(...units);
  const right = top * sum(neu) - sum(have);
  const big = have.indexOf(Math.max(...have));
  const byBig = have.map((x, i) => (at(have, big) * at(neu, i)) / at(neu, big) - x);
  return {
    text: `A firm absorbs the business of a sole trader. The three partners will share profits ${ratioText(neu)} in the order of the table, and their capitals shall stand in this ratio. Nobody wants to withdraw capital, so the others bring in cash until the ratio is reached. How much cash comes in altogether?`,
    tables: [partnerRows(n, ['Capital after all entries'], [have])],
    conventions: ['No partner brings in more than is needed.'],
    hints: ['Divide each capital by the partner’s number in the ratio. Whose capital can serve as the base?'],
    working: [
      ['For one unit', n.map((x, i) => `${x} ${r(at(units, i))}`).join(', ')],
      ['Base', `${r(top)}, the highest, as nobody withdraws`],
      ['Capital wanted', `${r(top)} × ${sum(neu)} = ${r(top * sum(neu))}`],
      ['Cash', `${r(top * sum(neu))} − ${r(sum(have))} = ${r(right)}`],
    ],
    explanation: `${r(right)} comes in. With a lower base at least one partner would have to withdraw.`,
    answer: right,
    errors: [
      err(byBig.reduce((s, x) => s + Math.max(0, x), 0), 'Took the largest capital as the base.', 'The highest capital for one unit counts, and not the largest amount.', true),
      err(3 * Math.max(...have) - sum(have), 'Made all capitals equal.', `They have to stand ${ratioText(neu)}.`),
      err(top * sum(neu), 'Gave the whole capital that is wanted.', 'Most of it is there already.'),
      err(sum(have) - Math.min(...units) * sum(neu), 'Took the lowest capital for one unit as the base.', 'Then the others would have to withdraw this amount.'),
      err(Math.max(...units.map((u, i) => (top - u) * at(neu, i))), 'Counted one partner only.', 'Two partners bring in cash.'),
    ],
  };
}, (q) => {
  const [o, c] = [ratiosIn(q)[0] ?? [], nums(q)];
  return Math.max(...c.map((x, i) => x / at(o, i))) * sum(o) - sum(c);
});

// ---------------------------------------------------------------- c6: debts between the firms, and the opening balance sheet

const debtors = figure(['A48.debtors-without-mutual-debts', 'c6', 'easy'], (rng) => {
  const [a, b, ca, cb] = [rng.step(50_000, 90_000, 5000), rng.step(30_000, 70_000, 5000), rng.step(30_000, 60_000, 5000), rng.step(25_000, 50_000, 5000)];
  const owed = rng.step(4000, 15_000, 1000);
  const right = a + b - owed;
  return {
    text: `Two firms merge, and the new firm takes over all their debtors and creditors. Of the debtors of the first firm ${r(owed)} is owed by the second firm. What amount of debtors is shown in the opening balance sheet of the new firm?`,
    tables: [{ head: ['Particulars', 'First firm', 'Second firm'], rows: [['Debtors', r(a), r(b)], ['Creditors', r(ca), r(cb)]] }],
    hints: ['Can a firm owe money to itself?'],
    working: [['Debtors of both firms', `${r(a)} + ${r(b)} = ${r(a + b)}`], ['Less the debt between them', `${r(a + b)} − ${r(owed)} = ${r(right)}`]],
    explanation: `${r(right)}. The creditors fall by the same ${r(owed)}, as this sum was in the books of the second firm as a debt.`,
    answer: right,
    errors: [
      err(a + b, 'Simply added the two amounts.', 'After the merger debtor and creditor are the same firm.', true),
      err(right - owed, 'Deducted the debt twice.', 'It is in the debtors once, and in the creditors once.'),
      err(a + b + owed, 'Added the debt.', 'It disappears.'),
      err(ca + cb - owed, 'Took the creditors.', 'The question asks for the debtors.'),
      err(a - owed, 'Left out the debtors of the second firm.', 'The new firm takes over both.'),
    ],
  };
}, (q) => val(q, 'Debtors') + val(q, 'Debtors', 2) - (amounts(q)[0] ?? NaN));

const unsold = figure(['A48.stock-bought-from-the-other-firm', 'c6', 'medium'], (rng) => {
  const pct = rng.pick([20, 25, 50]);
  const cost = rng.step(8000, 24_000, 1000);
  const billed = cost * (1 + pct / 100);
  const [a, b] = [rng.step(40_000, 80_000, 5000), rng.step(50_000, 90_000, 5000)];
  const gain = billed - cost;
  const right = a + b - gain;
  if (!whole(billed)) return null;
  return {
    text: `Two firms merge. Their stocks stand in the books at ${r(a)} and ${r(b)}. The stock of the second firm includes goods for ${r(billed)} that it had bought from the first firm, which sells at cost plus ${pct}%. The new firm shall show all stock at the cost to the two old businesses taken together. At what amount is the stock shown?`,
    conventions: ['Apart from this, the new firm takes over the stocks at book value.'],
    hints: ['How much of the price is profit of the first firm?'],
    working: [['Profit in these goods', `${r(billed)} × ${pct}/${100 + pct} = ${r(gain)}`], ['Stock', `${r(a)} + ${r(b)} − ${r(gain)} = ${r(right)}`]],
    explanation: `${r(right)}. Seen from the new firm, a profit on goods that are still in store has not been earned.`,
    answer: right,
    errors: [
      err(a + b - (billed * pct) / 100, `Took ${pct}% of the price.`, 'The percentage is counted on cost, and the price contains cost and profit.', true),
      err(a + b, 'Simply added the two stocks.', 'The goods stand in the books above the cost to the two businesses together.'),
      err(a + b - billed, 'Took out the whole price.', 'The goods are there. Only the profit is removed.'),
      err(a + b + gain, 'Added the profit.', 'It has to be taken out.'),
      err(a + b - cost, 'Took out the cost.', 'The profit is what has to go.'),
    ],
  };
}, (q) => {
  const [a = NaN, b = NaN, billed = NaN] = amounts(q);
  const pct = grab(q, /plus (\d+)%/);
  return a + b - (billed * pct) / (100 + pct);
});

const total = figure(['A48.total-of-the-opening-balance-sheet', 'c6', 'complex'], (rng) => {
  const f = [0, 1].map(() => ({ plant: rng.step(80_000, 1_50_000, 5000), stock: rng.step(30_000, 70_000, 5000), debts: rng.step(30_000, 60_000, 5000), bank: rng.step(5000, 20_000, 1000), owed: rng.step(20_000, 50_000, 5000) })) as [Firm, Firm];
  const owed = rng.step(4000, 12_000, 1000);
  const more = rng.step(5000, 20_000, 1000);
  const cash = rng.step(6000, 24_000, 1000);
  const all = (k: keyof Firm) => f[0][k] + f[1][k];
  const gross = all('plant') + all('stock') + all('debts') + all('bank');
  const right = gross - owed + more + cash;
  if (more === owed || cash === owed || cash === more) return null;
  const line = (label: string, k: keyof Firm) => [label, r(f[0][k]), r(f[1][k])];
  return {
    text: `Two firms merge, and the new firm takes over everything in the table. The machinery of the first firm is valued ${r(more)} higher. The second firm owes the first ${r(owed)} for goods, and this sum is in the figures. To reach the agreed capitals, the partners bring ${r(cash)} into the bank of the new firm. What is the total of its opening balance sheet?`,
    tables: [{ head: ['Particulars', 'First firm', 'Second firm'], rows: [line('Machinery', 'plant'), line('Stock', 'stock'), line('Debtors', 'debts'), line('Bank', 'bank'), line('Creditors', 'owed')] }],
    hints: ['Work out the assets side. Which three facts of the text change it?'],
    working: [['Assets of both firms', r(gross)], ['Changes', `+ ${r(more)} − ${r(owed)} + ${r(cash)}`], ['Total', r(right)]],
    explanation: `The total is ${r(right)}. On the other side stand creditors of ${r(all('owed') - owed)} and capitals of ${r(right - all('owed') + owed)}.`,
    answer: right,
    errors: [
      err(right + owed, 'Left the debt between the firms in.', 'The new firm cannot owe money to itself.', true),
      err(right - cash, 'Forgot the cash brought in.', 'It raises the bank balance and the capitals.'),
      err(right - more, 'Used the old value of the machinery.', 'The new firm records the agreed value.'),
      err(right - all('owed') + owed, 'Gave the capitals only.', 'The total also contains the creditors.'),
      err(right + 2 * owed, 'Added the debt between the firms.', 'It is cancelled, so debtors and creditors both fall.'),
      err(right + all('owed') - owed, 'Added the creditors to the assets.', 'They stand on the other side of the balance sheet.'),
    ],
  };
}, (q) => {
  const [more = NaN, owed = NaN, cash = NaN] = amounts(q);
  return ['Machinery', 'Stock', 'Debtors', 'Bank'].reduce((s, l) => s + val(q, l) + val(q, l, 2), 0) + more - owed + cash;
});
interface Firm { plant: number; stock: number; debts: number; bank: number; owed: number }

export const figureTemplates: Template[] = [share, worth, trader, result, backwards, credited, net, balancing, moved, fixedTotal, highest, debtors, unsold, total];
