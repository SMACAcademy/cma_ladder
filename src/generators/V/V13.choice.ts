/** V13 templates on the choice itself: net advantage of leasing (c6) and how the rate moves it (c7). */
import { costOfOwning, each, worth } from '@/engine/investment/leasing';
import type { Template } from '../api';
import {
  END_RENT, NEAREST, OTHER, OTHER_PROFIT, annuity4, at, cheaper, cheaperErrors, computedTextTemplate, dec, err, f4, factors4, item4, list, near, onEdge, percents, pickTerms, pickUser, readNumber, rupees, twoMarks,
} from './V13.shared';

const SAME = 'The firm discounts at what a loan costs it after tax.';
const text = (p: string, re: RegExp) => readNumber(re.exec(p)?.[1]);

const advantage = computedTextTemplate({
  id: 'V13.lease-or-buy-in-one-table',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const u = pickUser(rng);
    const { tax, k } = pickTerms(rng);
    const n = rng.pick([4, 5]);
    const dep = rng.step(1, 8, 0.5) * 1_00_000;
    const end = Math.round((dep * n * rng.pick([0.1, 0.15, 0.2])) / 10_000) * 10_000;
    const price = dep * n + end;
    const [a, last] = [annuity4(k, n), at(factors4(k, n), n - 1)];
    const shield = near(((dep * tax) / 100) * a);
    const sale = near(end * last);
    const own = price - shield - sale;
    const even = own / (a * (1 - tax / 100));
    const rent = Math.round((even * rng.pick([0.9, 0.93, 0.96, 1.04, 1.07, 1.1])) / 1000) * 1000;
    const rents = near(((rent * (100 - tax)) / 100) * a);
    const adv = own - rents;
    if (Math.abs(adv) < 0.012 * price || onEdge(((dep * tax) / 100) * a, ((rent * (100 - tax)) / 100) * a, end * last)) return null;
    return {
      text: `${u.firm} needs a ${u.one} for ${n} years. It can lease it or buy it on loan. Which way is cheaper in money of today, and by how much?`,
      tables: [list([
        ['Price', rupees(price)],
        ['Sale at the end, equal to the book value', rupees(end)],
        ['Depreciation, in equal parts', `${rupees(dep)} a year`],
        ['Rent, at the end of each year', rupees(rent)],
        ['Tax rate', `${tax}%`],
        [`Annuity factor for ${n} years at ${k}%`, f4(a)],
        [`Factor for the end of year ${n} at ${k}%`, f4(last)],
      ])],
      conventions: [`The loan costs ${k}% after tax, and the firm discounts at this rate.`, OTHER, NEAREST],
      hints: ['Cost of owning: price, less tax saved by depreciation, less the sale.', 'Cost of leasing: the rents after tax.'],
      working: [
        { title: 'Owning', text: `${rupees(price)} - ${rupees(shield)} - ${rupees(sale)} = ${rupees(own)}` },
        { title: 'Leasing', text: `${rupees((rent * (100 - tax)) / 100)} × ${f4(a)} = ${rupees(rents)}` },
        { title: 'Difference', text: `${rupees(Math.max(own, rents))} - ${rupees(Math.min(own, rents))} = ${rupees(Math.abs(adv))}` },
      ],
      explanation: `The net advantage of leasing is the cost of owning less the cost of leasing. ${adv > 0 ? 'It is above nil here, so the lease wins.' : 'It is below nil here, so buying wins.'}`,
      correct: cheaper(adv),
      errors: cheaperErrors(adv, [
        [price - sale - rents, 'Left out the tax saved by depreciation.', 'The owner writes the asset off. This makes owning cheaper.'],
        [price - shield - rents, 'Left out the sale at the end.', 'The lessee gives the asset back, and the owner sells it.'],
        [own - near(rent * a), 'Took the rents before tax.', 'A rent is a deduction too.'],
      ], rng.int(0, 2)),
    };
  },
  check(q) {
    const [price, end, dep, rent, tax, a, last] = ['Price', 'Sale', 'Depreciation', 'Rent', 'Tax', 'Annuity', 'Factor'].map((s) => item4(q, s)) as [number, number, number, number, number, number, number];
    return cheaper(price - near((dep * tax * a) / 100) - near(end * last) - near((rent * (100 - tax) * a) / 100));
  },
});

const wrongLine = computedTextTemplate({
  id: 'V13.one-wrong-line-in-the-managers-sheet',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const u = pickUser(rng);
    const { tax, k } = pickTerms(rng);
    const n = rng.pick([4, 5]);
    const dep = rng.step(1, 8, 0.5) * 1_00_000;
    const end = Math.round((dep * n * rng.pick([0.1, 0.15, 0.2])) / 10_000) * 10_000;
    const price = dep * n + end;
    const [a, last] = [annuity4(k, n), at(factors4(k, n), n - 1)];
    const right = { shield: near(((dep * tax) / 100) * a), sale: near(end * last) };
    const even = (price - right.shield - right.sale) / (a * (1 - tax / 100));
    const rent = Math.round((even * rng.pick([0.92, 0.95, 1.05, 1.08])) / 1000) * 1000;
    const rents = near(((rent * (100 - tax)) / 100) * a);
    const fault = rng.pick(['rent', 'dep', 'sale'] as const);
    const shown = { rent: fault === 'rent' ? near(rent * a) : rents, dep: fault === 'dep' ? near(dep * a) : right.shield, sale: fault === 'sale' ? end : right.sale };
    const his = price - shown.rent - shown.dep - shown.sale;
    const adv = price - rents - right.shield - right.sale;
    if (Math.abs(adv) < 0.012 * price || onEdge(((dep * tax) / 100) * a, ((rent * (100 - tax)) / 100) * a, end * last)) return null;
    const signed = (x: number) => (x < 0 ? `−${rupees(-x)}` : rupees(x));
    const why = {
      rent: { line: 'the rents', good: `${rupees(rent)} × ${dec(1 - tax / 100, 2)} × ${f4(a)} = ${rupees(rents)}`, note: 'The rents were taken before tax, but a rent is a deduction.' },
      dep: { line: 'depreciation', good: `${rupees(dep)} × ${tax}% × ${f4(a)} = ${rupees(right.shield)}`, note: 'The lessee gives up the tax saved by depreciation, not the depreciation itself.' },
      sale: { line: 'the sale', good: `${rupees(end)} × ${f4(last)} = ${rupees(right.sale)}`, note: `The sale comes only at the end of year ${n}, so it has to be discounted.` },
    }[fault];
    const twice = fault === 'rent' ? price - near((rent * tax * a) / 100) - right.shield - right.sale : fault === 'dep' ? price - rents - right.sale : price - rents - right.shield;
    return {
      text: `A manager of ${u.firm} has drawn up this sheet for a lease of ${n} years. Rents are paid at the end of each year, and the ${u.one} is written off in equal parts down to its sale value. The tax rate is ${tax}%, and the loan costs ${k}% after tax. **One line is wrong.** Which way is cheaper once it is put right?`,
      tables: [
        { head: ['Net advantage of leasing', 'How it was worked', 'Amount'], rows: [
          ['Price saved', 'paid today', rupees(price)],
          ['Less: Rents', `${rupees(rent)} a year${fault === 'rent' ? '' : ', after tax'}, × ${f4(a)}`, rupees(shown.rent)],
          ['Less: Depreciation given up', `${rupees(dep)} a year${fault === 'dep' ? '' : `, tax saved on it`}, × ${f4(a)}`, rupees(shown.dep)],
          ['Less: Sale given up', fault === 'sale' ? `sum at the end of year ${n}` : `${rupees(end)} × ${f4(last)}`, rupees(shown.sale)],
          ['Net advantage', '—', signed(his)],
        ] },
        list([[`Annuity factor for ${n} years at ${k}%`, f4(a)], [`Factor for the end of year ${n} at ${k}%`, f4(last)]]),
      ],
      conventions: [SAME, OTHER_PROFIT, NEAREST],
      hints: ['Every line has to hold cash after tax, in money of today.'],
      working: [
        { title: `The wrong line: ${why.line}`, text: why.good },
        { title: 'Net advantage of leasing', text: `${rupees(price)} - ${rupees(rents)} - ${rupees(right.shield)} - ${rupees(right.sale)} = ${signed(adv)}` },
      ],
      explanation: why.note,
      correct: cheaper(adv),
      errors: cheaperErrors(adv, [
        [his, 'Trusted the sheet.', why.note],
        [twice, fault === 'rent' ? 'Took off the tax saved on the rents instead of the rents after tax.' : `Struck out the line on ${why.line} altogether.`, fault === 'rent' ? 'The firm bears the rent less this saving.' : 'The line belongs there, but with another figure.'],
      ]),
    };
  },
  check(q) {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const how = (i: number) => rows[i]?.[1] ?? '';
    const p = q.prompt.text;
    const [a, last, tax, n] = [item4(q, 'Annuity'), item4(q, 'Factor'), text(p, /tax rate is (\d+)%/), text(p, /lease of (\d) years/)];
    const price = readNumber(rows[0]?.[2]);
    const dep = readNumber(how(2));
    return cheaper(price - near((readNumber(how(1)) * (100 - tax) * a) / 100) - near((dep * tax * a) / 100) - near((price - dep * n) * last));
  },
});

const upkeep = computedTextTemplate({
  id: 'V13.lessor-who-pays-for-upkeep',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const u = pickUser(rng);
    const { tax, k } = pickTerms(rng);
    const n = rng.pick([3, 4]);
    const dep = rng.step(1, 8, 0.5) * 1_00_000;
    const price = dep * n;
    const care = Math.round((price * rng.pick([0.05, 0.06, 0.08])) / 1000) * 1000;
    const a = annuity4(k, n);
    const shield = near(((dep * tax) / 100) * a);
    const cared = near(((care * (100 - tax)) / 100) * a);
    const even = (price - shield + cared) / (a * (1 - tax / 100));
    const rent = Math.round((even * rng.pick([0.9, 0.94, 1.03, 1.06, 1.1])) / 1000) * 1000;
    const rents = near(((rent * (100 - tax)) / 100) * a);
    const adv = price - shield + cared - rents;
    if (Math.abs(adv) < 0.012 * price || onEdge(((dep * tax) / 100) * a, ((rent * (100 - tax)) / 100) * a, ((care * (100 - tax)) / 100) * a)) return null;
    return {
      text: `${u.firm} can lease a ${u.one} for ${n} years at ${rupees(rent)} a year. The lessor pays for repairs and insurance. If the firm buys the ${u.one} for ${rupees(price)}, repairs and insurance cost it ${rupees(care)} a year. It would write the price off in equal parts over the ${n} years, with nothing left at the end. The operator of the ${u.one} costs ₹ 3,60,000 a year in both cases. The tax rate is ${tax}%. Which way is cheaper?`,
      conventions: [END_RENT, `The loan costs ${k}% after tax, and the firm discounts at this rate. The annuity factor for ${n} years is ${f4(a)}.`, OTHER, NEAREST],
      hints: ['Which costs does the firm pay in one case only?'],
      working: [
        { title: 'Owning', text: `${rupees(price)} - ${rupees((dep * tax) / 100)} × ${f4(a)} + ${rupees((care * (100 - tax)) / 100)} × ${f4(a)} = ${rupees(price - shield + cared)}` },
        { title: 'Leasing', text: `${rupees((rent * (100 - tax)) / 100)} × ${f4(a)} = ${rupees(rents)}` },
        { title: 'Difference', text: `${rupees(Math.abs(adv))}` },
      ],
      explanation: 'Repairs and insurance are paid only by the owner, so they belong to the cost of owning. The operator costs the same in both cases and drops out.',
      correct: cheaper(adv),
      errors: cheaperErrors(adv, [
        [adv - cared, 'Left out repairs and insurance.', 'As the owner, the firm would pay them itself. The rent covers them.'],
        [adv - 2 * cared, 'Added repairs and insurance to the lease.', 'The lessor pays them, so they are in the rent already.'],
        [price - shield + near(care * a) - rents, 'Took repairs and insurance before tax.', 'They are deductions like the rent.'],
      ], rng.int(0, 1)),
    };
  },
  check(q) {
    const p = q.prompt.text.replace(/operator.+/, '');
    const [rent = NaN, price = NaN, care = NaN] = [...p.matchAll(/₹ ([\d,]+)/g)].map((m) => readNumber(m[1]));
    const n = text(p, /for (\d) years/);
    const tax = text(q.prompt.text, /tax rate is (\d+)%/);
    const a = readNumber(/years is (\d\.\d+)/.exec(q.conventions.join(' '))?.[1]);
    const net = (x: number) => near((x * (100 - tax) * a) / 100);
    return cheaper(price - near((price * tax * a) / n / 100) + net(care) - net(rent));
  },
});

const mixed = computedTextTemplate({
  id: 'V13.net-advantage-with-two-rates',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const u = pickUser(rng);
    const [loan, tax] = rng.pick([[15, 40], [14, 30], [12, 30], [16, 40], [12, 25], [15, 30]] as const);
    const k = loan - rng.pick([1, 2, 3]);
    const n = rng.pick([3, 4]);
    const price = rng.step(3, 20, 1) * n * 1_00_000;
    const dep = price / n;
    const [ab, ak] = [annuity4(loan, n), annuity4(k, n)];
    const shield = (x: number) => near(((x * tax) / 100) * ak);
    // The loan that the lease takes the place of: its level instalments equal the rents.
    const rent = Math.round((price * rng.pick([0.88, 0.92, 0.95, 1.02, 1.06])) / ab / 1000) * 1000;
    const loanSum = rent * ab;
    let owed = loanSum;
    const interest = Array.from({ length: n }, () => { const i = (owed * loan) / 100; owed += i - rent; return i; });
    const saved = Math.round(worth(interest.map((i) => (i * tax) / 100), factors4(k, n)) / 1000) * 1000;
    const rents = near(rent * ab);
    const adv = price - rents + shield(rent) - shield(dep) - saved;
    if (Math.abs(adv) < 0.012 * price || onEdge(rent * ab, ((rent * tax) / 100) * ak, ((dep * tax) / 100) * ak)) return null;
    return {
      text: `${u.firm} compares a lease of a ${u.one} with a purchase on loan. By its rule, the rents before tax are discounted at the rate of the loan, since they replace instalments. All tax savings are discounted at the cost of capital. The ${u.one} has no value at the end. Which way is cheaper?`,
      tables: [list([
        ['Price', rupees(price)],
        [`Rent, at the end of each of ${n} years`, rupees(rent)],
        ['Depreciation, in equal parts', `${rupees(dep)} a year`],
        ['Tax rate', `${tax}%`],
        [`Loan, annuity factor at ${loan}%`, f4(ab)],
        [`Cost of capital, annuity factor at ${k}%`, f4(ak)],
        ['Tax saved on the interest of the loan, in money of today', rupees(saved)],
      ])],
      conventions: [OTHER, 'Round each present value to the nearest rupee.'],
      hints: ['Gain of leasing: price saved, and tax saved on the rents.', 'Given up by leasing: the tax saved on depreciation and on interest.'],
      working: [
        { title: 'Price less rents', text: `${rupees(price)} - ${rupees(rent)} × ${f4(ab)} = ${rupees(price)} - ${rupees(rents)}` },
        { title: 'Tax saved on the rents', text: `+ ${rupees((rent * tax) / 100)} × ${f4(ak)} = ${rupees(shield(rent))}` },
        { title: 'Given up', text: `Tax saved on depreciation: ${rupees((dep * tax) / 100)} × ${f4(ak)} = ${rupees(shield(dep))}. On interest: ${rupees(saved)}` },
        { title: 'Net advantage of leasing', text: `${rupees(price)} - ${rupees(rents)} + ${rupees(shield(rent))} - ${rupees(shield(dep))} - ${rupees(saved)} = ${adv < 0 ? '−' : ''}${rupees(Math.abs(adv))}` },
      ],
      explanation: 'With a rate before tax for the rents, the tax saved on the interest of the loan has to be a line of its own. With one rate after tax for all flows, it is inside the rate and must not be counted again.',
      correct: cheaper(adv),
      errors: cheaperErrors(adv, [
        [adv + saved, 'Left out the tax saved on interest.', `The rents are discounted at ${loan}% before tax, so this saving is not yet in the rate.`],
        [price - near(rent * ak) + shield(rent) - shield(dep) - saved, 'Discounted the rents at the cost of capital.', 'By the rule of the firm they go with the rate of the loan.'],
        [price - rents + shield(rent) - saved, 'Left out the tax saved by depreciation.', 'Only an owner may write the asset off.'],
      ], rng.pick([0, 2])),
    };
  },
  check(q) {
    const g = (s: string) => item4(q, s);
    const ak = g('Cost of capital');
    return cheaper(g('Price') - near(g('Rent') * g('Loan')) + near((g('Rent') * g('Tax rate') * ak) / 100) - near((g('Depreciation') * g('Tax rate') * ak) / 100) - g('Tax saved'));
  },
});

// ---------------------------------------------------------------- c7

const twoRates = computedTextTemplate({
  id: 'V13.does-another-rate-turn-the-choice',
  conceptId: 'c7',
  difficulty: 'complex',
  build(rng) {
    const u = pickUser(rng);
    const [low, high] = rng.pick([[6, 14], [7, 15], [8, 16], [9, 18]] as const);
    const [fl, fh] = [factors4(low, 3), factors4(high, 3)];
    const base = rng.step(2_00_000, 9_00_000, 20_000);
    const part = (x: number) => Math.round((base * x) / 1000) * 1000;
    // The lease has level payments; buying pays early or late.
    const slope = rng.pick([-0.45, -0.35, 0.35, 0.45]);
    const tilt = Math.sign(slope) * rng.pick([0.02, 0.022, 0.025, 0.03, 0, 0.07, -0.02]);
    const lease = [base, base, base];
    const buy = [part(1 - slope + tilt), part(1 + tilt), part(1 + slope + tilt)];
    const pv = (x: readonly number[], f: readonly number[]) => near(worth(x, f));
    const [dl, dh] = [pv(buy, fl) - pv(lease, fl), pv(buy, fh) - pv(lease, fh)];
    if ([dl, dh].some((d) => Math.abs(d) < 0.008 * base)) return null;
    const say = (a: number, b: number) => (a > 0 === b > 0 ? `${a > 0 ? 'Lease' : 'Buy'} at both rates` : `${a > 0 ? 'Lease' : 'Buy'} at ${low}%, but ${b > 0 ? 'lease' : 'buy'} at ${high}%`);
    const correct = say(dl, dh);
    const all = [say(1, 1), say(-1, -1), say(1, -1), say(-1, 1)];
    const plain = worth(buy, [1, 1, 1]) - 3 * base;
    const trap = Math.abs(plain) > 500 ? say(plain, plain) : say(-dl, dh);
    const key = trap === correct ? say(dl, -dh) : trap;
    return {
      text: `These are the net cash outflows of ${u.firm} for a ${u.one}, after all tax savings. One director wants to discount at ${low}%, another at ${high}%. Which way is cheaper?`,
      tables: [{ head: ['End of year', 'Lease', 'Buy on loan', `Factor at ${low}%`, `Factor at ${high}%`], rows: [0, 1, 2].map((i) => [String(i + 1), rupees(at(lease, i)), rupees(at(buy, i)), f4(at(fl, i)), f4(at(fh, i))]) }],
      conventions: [NEAREST],
      hints: ['Take buying less leasing, year by year. Then discount the three differences twice.'],
      working: [
        { title: `At ${low}%`, text: `Lease ${rupees(pv(lease, fl))}, buy ${rupees(pv(buy, fl))}` },
        { title: `At ${high}%`, text: `Lease ${rupees(pv(lease, fh))}, buy ${rupees(pv(buy, fh))}` },
      ],
      explanation: `${slope > 0 ? 'Buying pays more towards the end. A higher rate makes late payments weigh less, so it helps buying.' : 'Buying pays more at the beginning. A higher rate makes the later payments of the lease weigh less, so it helps the lease.'} ${dl > 0 === dh > 0 ? 'Here the lead is too large to be turned by it.' : `Between ${low}% and ${high}% the choice turns. So the rate has to be argued first: for flows fixed by contract, take what the loan costs after tax.`}`,
      correct,
      errors: all.filter((s) => s !== correct).map((s) => err(s, s === key ? (trap === key && Math.abs(plain) > 500 ? 'Added up the payments without discounting.' : 'Checked one rate only.') : 'Misread one of the two comparisons.', `At ${low}%, ${dl > 0 ? 'the lease' : 'buying'} is cheaper by ${rupees(Math.abs(dl))}, and at ${high}% ${dh > 0 ? 'the lease' : 'buying'} by ${rupees(Math.abs(dh))}.`, s === key ? true : undefined)),
    };
  },
  check(q) {
    const t = q.prompt.tables?.[0];
    const col = (i: number) => (t?.rows ?? []).map((r) => readNumber(r[i]));
    const [low, high] = percents(q) as [number, number];
    const gap = (f: number[]) => col(2).reduce((s, x, i) => s + (x - at(col(1), i)) * at(f, i), 0) > 0;
    const [a, b] = [gap(col(3)), gap(col(4))];
    return a === b ? `${a ? 'Lease' : 'Buy'} at both rates` : `${a ? 'Lease' : 'Buy'} at ${low}%, but ${b ? 'lease' : 'buy'} at ${high}%`;
  },
});

const noTax = computedTextTemplate({
  id: 'V13.firm-that-pays-no-tax-for-years',
  conceptId: 'c7',
  difficulty: 'complex',
  build(rng) {
    const u = pickUser(rng);
    const { loan, tax, k } = pickTerms(rng);
    if (k === 8.4) return null;
    const n = rng.pick([3, 4]);
    const dep = rng.step(2, 12, 0.5) * 1_00_000;
    const price = dep * n;
    const [ab, ak] = [annuity4(loan, n), annuity4(k, n)];
    const rent = Math.round((price * rng.pick([0.88, 0.92, 0.95, 1.03, 1.06])) / ab / 1000) * 1000;
    const adv = price - near(rent * ab);
    const taxed = price - near((dep * tax * ak) / 100) - near((rent * (100 - tax) * ak) / 100);
    if (Math.abs(adv) < 0.015 * price || onEdge(rent * ab)) return null;
    return {
      text: `${u.firm} has such large losses from past years that it will pay no tax during the next ${n} years. It needs a ${u.one} for this time. The price is ${rupees(price)}, and nothing is left at the end. A bank would lend the money at ${loan}%. A lessor asks for ${rupees(rent)} at the end of each year. For firms that pay tax, the rate is ${tax}%. Which way is cheaper for this firm?`,
      tables: [list([[`Annuity factor for ${n} years at ${loan}%`, f4(ab)], [`Annuity factor for ${n} years at ${k}%`, f4(ak)]])],
      conventions: ['The depreciation of these years will never save any tax for the firm.', NEAREST],
      hints: ['How much tax does a deduction save in a firm that pays none?', 'Then what does the loan cost it after tax?'],
      working: [
        { title: 'Rate', text: `Without tax, interest saves none: the loan costs the full ${loan}%` },
        { title: 'Leasing', text: `${rupees(rent)} × ${f4(ab)} = ${rupees(near(rent * ab))}` },
        { title: 'Owning', text: `${rupees(price)}, as depreciation saves nothing` },
        { title: 'Difference', text: rupees(Math.abs(adv)) },
      ],
      explanation: 'No tax means no savings on rents, interest or depreciation, and a rate before tax. A lessor who does pay tax can use the depreciation and pass a part of the saving on in a lower rent. This is a main reason for leases.',
      correct: cheaper(adv),
      errors: cheaperErrors(adv, [
        [taxed, `Reckoned with a tax rate of ${tax}%.`, 'This firm pays no tax, so its deductions save none.'],
        [price - near(rent * ak), `Discounted at ${k}%.`, 'This would be the cost of the loan if interest saved tax.'],
        [price - near((rent * (100 - tax) * ab) / 100), 'Took the tax off the rents.', 'No tax is paid, so none can be saved.'],
      ], rng.int(0, 1)),
    };
  },
  check(q) {
    const [price = NaN, rent = NaN] = [...q.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => readNumber(m[1]));
    const loan = text(q.prompt.text, /money at (\d+)%/);
    const f = q.prompt.tables?.[0]?.rows.find((r) => r[0]?.endsWith(`at ${loan}%`))?.[1];
    return cheaper(costOfOwning({ price, depreciation: each(0, 3), taxPct: 0, factors: each(1, 3) }) - near(rent * readNumber(f)));
  },
});

export const choiceTemplates: Template[] = [advantage, wrongLine, upkeep, mixed, twoRates, noTax].map((t) => twoMarks(t as Template));
