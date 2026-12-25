/** V25 templates on the NAV itself (c1), what moves it (c2), and loads (c3). */
import { afterExitLoad, navOf, priceWithFrontLoad } from '@/engine/investment/navReturns';
import type { Template } from '../api';
import { NO_TAX, PAISE, RUPEES, amounts, at, dec, err, figures, grab, inRow, keyed, paise, percents, pickFund, pickHolder, rupees, sumOf, twoMarks, unitsText } from './V25.shared';

const lakh = (x: number): string => unitsText(x, 2);

const statement = figures({
  id: 'V25.nav-from-a-statement-of-assets',
  conceptId: 'c1',
  difficulty: 'easy',
  format: PAISE,
  build(rng) {
    const units = rng.int(20, 60) * 2;
    const cost = rng.int(400, 900);
    const shares = Math.round((cost * rng.int(108, 150)) / 100);
    const [bonds, cash, due] = [rng.int(150, 400), rng.int(20, 80), rng.int(12, 40)];
    const [bought, fees] = [rng.int(20, 70), rng.int(6, 20)];
    const own = [shares, bonds, cash, due];
    const answer = navOf(own, [bought, fees], units);
    return {
      text: `The table shows all that ${pickFund(rng)} owns and owes on the evening of a business day. What is its NAV for one unit?`,
      tables: [{
        head: ['Item', '₹ lakh'],
        rows: [['Shares, at cost', lakh(cost)], ['Shares, at market prices', lakh(shares)], ['Bonds, at market prices', lakh(bonds)], ['Cash at bank', lakh(cash)], ['Dividends and interest due, not yet received', lakh(due)], ['Payable for shares bought', lakh(bought)], ['Fees due, not yet paid', lakh(fees)]],
      }],
      conventions: [`The scheme has ${units} lakh units. Bonds are shown without the interest that is due.`],
      hints: ['What would be left for the holders if everything were sold tonight and all debts were paid?'],
      working: [
        { title: 'Assets', text: `${own.map(lakh).join(' + ')} = ₹ ${lakh(sumOf(own))} lakh` },
        { title: 'Less debts', text: `${lakh(sumOf(own))} − ${bought} − ${fees} = ₹ ${lakh(sumOf(own) - bought - fees)} lakh` },
        { title: 'NAV', text: `${lakh(sumOf(own) - bought - fees)} ÷ ${units} = ${paise(answer)}` },
      ],
      explanation: 'Market prices count, and not cost. Income that is earned but not yet received belongs to the holders, and fees that are due do not.',
      answer,
      errors: keyed(rng, [
        err(navOf([cost, bonds, cash, due], [bought, fees], units), 'Took the shares at cost.', 'A holder who leaves tonight is paid by market prices.'),
        err(navOf(own, [], units), 'Forgot what the scheme owes.', 'Shares that are bought but not yet paid for, and fees that are due, lower the net assets.'),
        err(navOf([shares, bonds, cash], [bought, fees], units), 'Left out income that is due.', 'It has been earned already, so it belongs to the holders of today.'),
        err(navOf([cost, ...own], [bought, fees], units), 'Counted the shares twice, at cost and at market prices.', 'Both lines show the same shares.'),
        err(navOf([...own, bought, fees], [], units), 'Added the debts.', 'They have to be paid out of the assets.'),
      ], 3),
    };
  },
  check(q) {
    const v = (s: string) => inRow(q, s);
    const net = v('Shares, at market prices') + v('Bonds, at market prices') + v('Cash at bank') + v('Dividends and interest due, not yet received') - v('Payable for shares bought') - v('Fees due, not yet paid');
    return net / Number(/has (\d+) lakh units/.exec(q.conventions[0] ?? '')?.[1]);
  },
});

const accruing = figures({
  id: 'V25.nav-with-interest-and-fees-of-the-days',
  conceptId: 'c1',
  difficulty: 'medium',
  format: PAISE,
  build(rng) {
    const days = rng.pick([73, 146, 219, 292]);
    const part = days / 365;
    const [shares, face] = [rng.int(40, 90) * 10, rng.int(10, 40) * 10];
    const clean = Math.round((face * rng.int(94, 106)) / 100);
    const c = rng.pick([7, 7.5, 8, 9]);
    const fee = rng.pick([1, 1.25, 1.5, 2]);
    const mean = rng.int(60, 120) * 10;
    const units = rng.int(25, 60);
    const [interest, owed] = [face * (c / 100) * part, mean * (fee / 100) * part];
    const answer = navOf([shares, clean, interest], [owed], units);
    return {
      text: `${pickFund(rng)} holds shares worth ₹ ${lakh(shares)} lakh and bonds with a face value of ₹ ${lakh(face)} lakh. The bonds are worth ₹ ${lakh(clean)} lakh without accrued interest. They pay ${c}% once a year, and the last coupon came ${days} days ago. Since that day the scheme has not paid its management fee of ${fee}% a year either, which is reckoned on average net assets of ₹ ${lakh(mean)} lakh. There are ${units} lakh units. What is the NAV of today?`,
      conventions: ['A year has 365 days. There are no other assets or debts.'],
      hints: ['Interest and fees grow day by day, even if no money moves.', `Take ${days} ÷ 365 of a year for both.`],
      working: [
        { title: 'Interest earned', text: `${lakh(face)} × ${c}% × ${days}/365 = ₹ ${lakh(interest)} lakh` },
        { title: 'Fee owed', text: `${lakh(mean)} × ${fee}% × ${days}/365 = ₹ ${lakh(owed)} lakh` },
        { title: 'NAV', text: `(${lakh(shares)} + ${lakh(clean)} + ${lakh(interest)} − ${lakh(owed)}) ÷ ${units} = ${paise(answer)}` },
      ],
      explanation: 'Without these entries, whoever leaves today would lose interest that has been earned, and would escape a fee for days already used.',
      answer,
      errors: keyed(rng, [
        err(navOf([shares, clean], [], units), 'Left out interest and fee, as no money has moved.', 'Both have accrued and change what a unit is worth.'),
        err(navOf([shares, clean, interest], [], units), 'Left out the fee.', 'It is owed for the days that have passed.'),
        err(navOf([shares, clean, face * (c / 100)], [mean * (fee / 100)], units), 'Took interest and fee for a full year.', `Only ${days} of 365 days have passed.`),
        err(navOf([shares, clean], [owed], units), 'Left out the interest.', 'It has been earned for the days that have passed.'),
        err(navOf([shares, face, interest], [owed], units), 'Took the bonds at face value.', 'They count at what they are worth today.'),
      ], 2),
    };
  },
  check(q) {
    const s = (re: RegExp) => grab(q, re);
    const d = s(/came (\d+) days ago/) / 365;
    const [c, fee] = percents(q) as [number, number];
    return (s(/shares worth ₹ ([\d,.]+) lakh/) + s(/are worth ₹ ([\d,.]+) lakh without/) + d * 0.01 * (c * s(/face value of ₹ ([\d,.]+) lakh/) - fee * s(/net assets of ₹ ([\d,.]+) lakh/))) / s(/There are (\d+) lakh units/);
  },
});

const SECTORS = ['Software', 'Cement', 'Banks', 'Medicines', 'Transport', 'Foods'] as const;
const indices = figures({
  id: 'V25.nav-from-sector-indices',
  conceptId: 'c1',
  difficulty: 'complex',
  format: PAISE,
  build(rng) {
    const names = rng.shuffle([...SECTORS]).slice(0, 3);
    const cost = names.map(() => rng.int(8, 40));
    const then = names.map(() => rng.int(6, 16) * 250);
    const grow = [rng.int(115, 160), rng.int(80, 98), rng.int(105, 140)];
    const now = then.map((x, i) => (x * at(grow, i)) / 100);
    const worth = cost.map((x, i) => (x * at(now, i)) / at(then, i));
    const [bonds, cash, owed] = [rng.int(5, 15), rng.int(2, 6), rng.int(1, 4)];
    const price = rng.pick([92, 94, 95, 96, 104, 105, 108]);
    const units = rng.int(20, 50) / 10;
    if (now.some((x) => !Number.isInteger(x))) return null;
    const bondWorth = (bonds * price) / 100;
    const answer = navOf([...worth, bondWorth, cash], [owed], units);
    const all = sumOf(cost);
    return {
      text: `${pickFund(rng)} bought shares of three sectors when it started. Each part has moved exactly like the index of its sector. The scheme also holds Government bonds with a face value of ₹ ${bonds} crore, which stand at ₹ ${price} for each ₹ 100 with all interest received, and cash of ₹ ${cash} crore. It owes ₹ ${owed} crore of expenses. There are ${unitsText(units, 1)} crore units. What is the NAV?`,
      tables: [{ head: ['Sector', 'Cost (₹ crore)', 'Index at purchase', 'Index now'], rows: names.map((x, i) => [x, String(at(cost, i)), at(then, i).toLocaleString('en-IN'), at(now, i).toLocaleString('en-IN')]) }],
      hints: ['Bring each part to its worth of today with its own index.', 'Worth now = cost × index now ÷ index at purchase.'],
      working: [
        { title: 'Shares now', text: `${names.map((x, i) => `${x}: ${at(cost, i)} × ${at(now, i).toLocaleString('en-IN')} ÷ ${at(then, i).toLocaleString('en-IN')} = ${lakh(at(worth, i))}`).join('; ')}. In all ₹ ${lakh(sumOf(worth))} crore` },
        { title: 'Bonds', text: `${bonds} × ${price} ÷ 100 = ₹ ${lakh(bondWorth)} crore` },
        { title: 'NAV', text: `(${lakh(sumOf(worth))} + ${lakh(bondWorth)} + ${cash} − ${owed}) ÷ ${unitsText(units, 1)} = ${paise(answer)}` },
      ],
      explanation: 'An index serves here to bring cost to market value. In practice the scheme takes the closing price of each share.',
      answer,
      errors: keyed(rng, [
        err(navOf([...cost, bondWorth, cash], [owed], units), 'Took the shares at cost.', 'The indices have moved since the purchase.'),
        err(navOf([(all * sumOf(now)) / sumOf(then), bondWorth, cash], [owed], units), 'Added up the indices and used one common growth.', 'Each part grows with its own index, on its own cost.'),
        err(navOf([...worth, bonds, cash], [owed], units), 'Took the bonds at face value.', `They stand at ₹ ${price} for each ₹ 100.`),
        err(navOf([...worth, bondWorth, cash], [], units), 'Left out the expenses that are owed.', 'They have to be paid out of the assets.'),
        err(navOf([...worth, bondWorth], [owed], units), 'Left out the cash.', 'Cash belongs to the holders too.'),
      ], 2),
    };
  },
  check(q) {
    const shares = (q.prompt.tables?.[0]?.rows ?? []).reduce((s, r) => { const [c, a, b] = r.slice(1).map((x) => Number(x.replace(/,/g, ''))) as [number, number, number]; return s + (c / a) * b; }, 0);
    return (shares + (grab(q, /value of ₹ (\d+) crore/) / 100) * grab(q, /stand at ₹ (\d+) for/) + grab(q, /cash of ₹ (\d+) crore/) - grab(q, /owes ₹ (\d+) crore/)) / grab(q, /There are ([\d.]+) crore units/);
  },
});

const aDay = figures({
  id: 'V25.nav-after-a-day-of-trades-and-new-money',
  conceptId: 'c2',
  difficulty: 'complex',
  format: PAISE,
  build(rng) {
    const count = [rng.int(2, 6), rng.int(2, 6)];
    const open = [rng.int(20, 60) * 5, rng.int(20, 60) * 5];
    const noon = [at(open, 0) + rng.pick([-10, -5, 5, 10, 15]), at(open, 1) + rng.pick([-10, -5, 5, 10])];
    const close = [at(noon, 0) + rng.pick([-15, -10, 10, 20]), at(noon, 1) + rng.pick([-15, -10, 5, 10, 20])];
    const cash = rng.int(6, 12) * 100;
    const more = rng.pick([1, 2]);
    const units = rng.int(30, 60);
    const fresh = rng.int(3, 9) * 50;
    const paid = more * at(noon, 1);
    if (paid > cash) return null;
    const left = cash - paid;
    const end = at(count, 0) * at(close, 0) + (at(count, 1) + more) * at(close, 1) + left;
    const answer = end / units;
    return {
      text: `In the morning ${pickFund(rng)} holds the shares in the table and cash of ₹ ${lakh(cash)} lakh. At noon it buys ${more} lakh more shares of Q at ₹ ${at(noon, 1)} and pays at once. During the day investors send ₹ ${fresh} lakh for new units, which they get at the NAV of the same evening. In the morning there are ${units} lakh units. What is the NAV of the evening?`,
      tables: [{ head: ['Share', 'Number (lakh)', 'Price in the morning (₹)', 'Price in the evening (₹)'], rows: [0, 1].map((i) => [at(['P', 'Q'], i), String(at(count, i)), String(at(open, i)), String(at(close, i))]) }],
      conventions: ['A purchase is booked on the day of the trade. The scheme has no debts. Leave out costs of dealing.'],
      hints: ['New units come in at the very NAV that is asked for. What does that do to it?', 'Value the shares held in the evening, those bought at noon included, at evening prices.'],
      working: [
        { title: 'Cash left', text: `${lakh(cash)} − ${more} × ${at(noon, 1)} = ₹ ${lakh(left)} lakh` },
        { title: 'Old holders’ assets', text: `${at(count, 0)} × ${at(close, 0)} + ${at(count, 1) + more} × ${at(close, 1)} + ${lakh(left)} = ₹ ${lakh(end)} lakh` },
        { title: 'NAV', text: `${lakh(end)} ÷ ${units} = ${paise(answer)}. New money and new units come in at this rate, so they leave it as it is` },
      ],
      explanation: 'A purchase only turns cash into shares. What moves the NAV is the price after it. New units at the right NAV bring in just what they are worth.',
      answer,
      errors: keyed(rng, [
        err((end + fresh) / units, 'Added the new money but no new units.', 'The money comes with units, at the same NAV.'),
        err((at(count, 0) * at(open, 0) + at(count, 1) * at(open, 1) + cash) / units, 'Gave the NAV of the morning.', 'Prices have changed, also for the shares bought at noon.'),
        err((at(count, 0) * at(close, 0) + at(count, 1) * at(close, 1) + cash) / units, 'Left the purchase out.', 'The shares bought at noon have changed in price by the evening.'),
        err((end - fresh) / units, 'Took the new money off.', 'It is no loss of the scheme. It comes in with units of the same worth.'),
        err((at(count, 0) * at(close, 0) + (at(count, 1) + more) * at(close, 1) + cash) / units, 'Added the new shares but left the cash as it was.', `They cost ₹ ${lakh(paid)} lakh.`),
      ], 2),
    };
  },
  check(q) {
    const [p, r] = (q.prompt.tables?.[0]?.rows ?? []).map((x) => x.slice(1).map(Number)) as [number[], number[]];
    const more = grab(q, /buys (\d+) lakh/);
    // From the morning worth: gains of the shares held, and of those bought at noon.
    const morning = at(p, 0) * at(p, 1) + at(r, 0) * at(r, 1) + grab(q, /cash of ₹ ([\d,]+) lakh/);
    return (morning + at(p, 0) * (at(p, 2) - at(p, 1)) + at(r, 0) * (at(r, 2) - at(r, 1)) + more * (at(r, 2) - grab(q, /of Q at ₹ (\d+)/))) / grab(q, /there are (\d+) lakh units/);
  },
});

const tooCheap = figures({
  id: 'V25.nav-after-units-at-a-wrong-price',
  conceptId: 'c2',
  difficulty: 'medium',
  format: PAISE,
  build(rng) {
    const [old, fresh] = [rng.int(5, 20), rng.int(2, 10)];
    const right = rng.int(30, 90);
    const wrong = right + rng.pick([-8, -6, -5, -4, 4, 5, 6]);
    if (old === fresh) return null;
    const answer = (old * right + fresh * wrong) / (old + fresh);
    const cheap = wrong < right;
    return {
      text: `One evening the units of ${pickFund(rng)} are really worth ₹ ${right} each, but by mistake the scheme publishes a NAV of ₹ ${wrong}. At this price it issues ${fresh} lakh new units to investors. There were ${old} lakh units before. What is each unit worth after the issue, if nobody makes the mistake good?`,
      conventions: ['Prices of the securities do not change meanwhile.'],
      hints: ['Add the money that came in to the true worth of the old units.'],
      working: [
        { title: 'Net assets', text: `${old} × ${right} + ${fresh} × ${wrong} = ₹ ${lakh(old * right + fresh * wrong)} lakh` },
        { title: 'NAV', text: `${lakh(old * right + fresh * wrong)} ÷ (${old} + ${fresh}) = ${paise(answer)}` },
      ],
      explanation: cheap ? 'The new holders gain what the old ones lose. This is why a wrong NAV has to be put right with money.' : 'The new holders have paid too much, and the old ones gain it. This is why a wrong NAV has to be put right with money.',
      answer,
      errors: keyed(rng, [
        err(right, 'Thought that new units never change the NAV.', 'This holds only if they are issued at the right NAV.'),
        err((right + wrong) / 2, 'Took the plain average of both prices.', 'There are more units of one kind than of the other.'),
        err((old * wrong + fresh * right) / (old + fresh), 'Mixed up the weights.', 'The old units are the ones that are worth the true NAV.'),
        err(wrong, 'Took the wrong NAV for the worth.', 'A mistake in the published figure does not change what the scheme owns.'),
      ], 2),
    };
  },
  check(q) {
    const [right, wrong] = amounts(q) as [number, number];
    const fresh = grab(q, /issues (\d+) lakh/);
    return right - ((right - wrong) * fresh) / (fresh + grab(q, /were (\d+) lakh/));
  },
});

// ---------------------------------------------------------------- c3

const redeemed = figures({
  id: 'V25.money-after-an-exit-load',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [older, newer] = [rng.int(3, 10) * 50, rng.int(6, 16) * 50];
    const out = older + rng.int(3, newer / 50 - 2) * 50;
    const nav = rng.int(40, 160);
    const load = rng.pick([2, 2.5, 3]);
    const fresh = out - older;
    const answer = out * nav - (fresh * nav * load) / 100;
    if (!Number.isInteger(answer) || fresh < 0.45 * out || older === fresh) return null;
    return {
      text: `${pickHolder(rng)} bought ${older} units of ${pickFund(rng)} two years ago and ${newer} units five months ago. Now ${out} units are redeemed at a NAV of ₹ ${nav}. The scheme takes an exit load of ${load}% of the NAV on units held for less than one year. How much money comes in?`,
      conventions: ['The units bought first are the first to be redeemed.', NO_TAX],
      hints: ['How many of the redeemed units come from the newer purchase?'],
      working: [
        { title: 'Units with load', text: `${out} − ${older} = ${fresh}` },
        { title: 'Load', text: `${fresh} × ₹ ${nav} × ${load}% = ${rupees((fresh * nav * load) / 100)}` },
        { title: 'Money', text: `${out} × ₹ ${nav} − ${rupees((fresh * nav * load) / 100)} = ${rupees(answer)}` },
      ],
      explanation: 'The load is a part of the NAV. It is not a gain of the manager: it goes to the scheme, and so to those who stay.',
      answer,
      errors: keyed(rng, [
        err(out * afterExitLoad(nav, load), 'Took the load on all units.', `${older} of them were held for two years and leave free.`),
        err(out * nav - (newer * nav * load) / 100, 'Took the load on all of the newer units.', `Only ${fresh} of them are redeemed now.`),
        err(out * nav - (fresh * nav * load * 5) / 1200, 'Took the load for five months of a year.', 'A load is taken once and in full. It is no yearly rate.'),
        err(older * nav, 'Counted only the units that are free of load.', `All ${out} units are redeemed. The load lowers what the newer ones bring, but they are still paid for.`),
        err(out * nav, 'Forgot the load.', `${fresh} units were held for five months only.`),
        err(out * nav - (older * nav * load) / 100, 'Took the load on the older units.', 'It falls on units held for less than a year.'),
      ], 3),
    };
  },
  check(q) {
    const older = grab(q, /bought (\d+) units/);
    const out = grab(q, /Now (\d+) units/);
    const nav = grab(q, /NAV of ₹ (\d+)/);
    return older * nav + (out - older) * nav * (1 - (percents(q)[0] as number) / 100);
  },
});

const front = figures({
  id: 'V25.price-and-nav-with-a-front-load',
  conceptId: 'c3',
  difficulty: 'easy',
  format: PAISE,
  build(rng) {
    const load = rng.pick([3, 4, 5, 6, 7]);
    const x = rng.int(100, 800) / 10;
    const toPrice = rng.bool();
    const answer = toPrice ? priceWithFrontLoad(x, load) : afterExitLoad(x, load);
    const where = 'An investment pool abroad still charges a front load';
    return {
      text: toPrice
        ? `${where} of ${load}% when units are sold. Its NAV is ${paise(x)}. What does a buyer pay for one unit?`
        : `${where} of ${load}% when units are sold. A buyer pays ${paise(x)} for one unit. What is the NAV behind this price?`,
      conventions: ['The load is a part of the price that the buyer pays, and the rest is the NAV.', 'Mutual funds in India may not charge such a load.'],
      hints: [`If the price is 100, the load is ${load}. What is left for the NAV?`],
      working: [{ title: toPrice ? 'Price' : 'NAV', text: toPrice ? `${paise(x)} ÷ (1 − ${load}%) = ${paise(answer)}` : `${paise(x)} × (1 − ${load}%) = ${paise(answer)}` }],
      explanation: `Of each ₹ 100 paid, only ₹ ${100 - load} are invested. So the units have to rise by more than ${load}% before the buyer is even.`,
      answer,
      errors: keyed(rng, toPrice
        ? [
            err(x * (1 + load / 100), 'Added the load to the NAV.', 'The load is a part of the price, and not of the NAV.'),
            err(x * (1 - load / 100), 'Took the load off the NAV.', 'A buyer pays more than the NAV.'),
            err(x, 'Took the NAV for the price.', 'The load comes on top of the NAV.'),
            err(x * (1 + (2 * load) / 100), 'Added the load twice.', 'It is taken once, out of the price.'),
          ]
        : [
            err(x / (1 + load / 100), 'Treated the load as an addition to the NAV.', 'It is a part of the price.'),
            err(x / (1 - load / 100), 'Went the wrong way.', 'The NAV is lower than the price.'),
            err(x, 'Took the price for the NAV.', 'The load does not reach the pool.'),
            err(x * (1 - (2 * load) / 100), 'Took the load off twice.', 'It is taken once, out of the price.'),
          ], 2),
    };
  },
  check(q) {
    const [x, load] = [amounts(q)[0] as number, percents(q)[0] as number];
    return q.prompt.text.includes('Its NAV') ? (100 * x) / (100 - load) : x - (x * load) / 100;
  },
});

const target = figures({
  id: 'V25.nav-for-a-wished-return-after-the-load',
  conceptId: 'c3',
  difficulty: 'medium',
  format: PAISE,
  build(rng) {
    const nav = rng.int(20, 90) * 2;
    const months = rng.pick([3, 4, 6, 8, 9]);
    const wish = rng.pick([8, 9, 10, 12, 15]);
    const load = rng.pick([1, 1.5, 2, 3]);
    const grown = nav * (1 + (wish * months) / 1200);
    const answer = grown / (1 - load / 100);
    return {
      text: `${pickHolder(rng)} buys units of ${pickFund(rng)} at a NAV of ₹ ${nav} and wants to leave after ${months} months with a return of ${wish}% a year. Units redeemed within a year bear an exit load of ${load}% of the NAV. How high must the NAV be on that day?`,
      conventions: [`The yearly return is simple: ${months} months bring ${months}/12 of it.`, 'The scheme pays nothing out meanwhile.', NO_TAX],
      hints: ['How much must one unit bring in after the load?', `This sum is ${dec(100 - load, 1)}% of the NAV.`],
      working: [
        { title: 'Wanted in hand', text: `${nav} × (1 + ${wish}% × ${months}/12) = ${paise(grown)}` },
        { title: 'NAV', text: `${paise(grown)} ÷ (1 − ${load}%) = ${paise(answer)}` },
      ],
      explanation: 'The load is reckoned on the NAV of the last day, gains included. So divide by what is left of it.',
      answer,
      errors: keyed(rng, [
        err(grown, 'Forgot the load.', `Of this NAV only ${dec(100 - load, 1)}% would be paid out.`),
        err(nav * (1 + wish / 100) / (1 - load / 100), 'Took the return of a full year.', `The money is invested for ${months} months.`),
        err(grown * (1 - load / 100), 'Took the load off instead of allowing for it.', 'The NAV has to be higher than the sum in hand.'),
        err(nav * (1 + wish / 100), 'Took a full year and forgot the load.', 'Both the time and the load change the NAV that is needed.'),
        err(nav / (1 - load / 100), 'Covered the load only.', 'A return is wanted as well.'),
      ], 2),
    };
  },
  check(q) {
    const [wish, load] = percents(q) as [number, number];
    return (amounts(q)[0] as number) * (12 + (grab(q, /after (\d+) months/) * wish) / 100) / 12 * 100 / (100 - load);
  },
});

export const navTemplates: Template[] = [statement, accruing, indices, aDay, tooCheap, redeemed, front, target].map((t) => twoMarks(t as Template));
