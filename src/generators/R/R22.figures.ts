/** R22 figure templates: tax on virtual digital assets, deduction at source, tokens on a building, loans on coins, and a run on a stablecoin. The rates stand in each question. */
import { table } from '@/content/rich';
import { VDA } from '@/content/R/R22.rules';
import { assetIncome, deducted, fallToSale, flatTax, leftPerToken, tokenIncome } from '@/engine/markets/digitalAssets';
import { toDecimals } from '@/engine/math/round';
import type { Template } from '../api';
import type { OptionFormat } from '../C/costing.shared';
import { NOW, PERCENT, RUPEES, clear, err, figureTemplate, grab, keyed, patiently, percents, r, rowsOf, rupeesOf, tidy, twoMarks } from './R21.shared';

const read = (s: string | undefined): number => Number((s ?? '').replace(/[₹,\s]/g, ''));
const CENTS: OptionFormat = { dp: 1, text: (n) => `${toDecimals(n, 1)} cents`, roundingNote: 'Amounts in the options are rounded to one decimal place.' };
const NAMES = ['Nandan', 'Ishita', 'Farida', 'Joseph', 'Tenzin', 'Lavanya', 'Kabir'] as const;
const RATES = `The tax is ${VDA.ratePct}%, with a cess of ${VDA.cessPct}% on the tax. There is no surcharge.`;
const tax = (x: number) => flatTax(x, VDA.ratePct, VDA.cessPct);

const oneSale = figureTemplate({
  id: 'R22.tax-on-one-sale',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build: patiently((rng) => {
    const who = rng.pick(NAMES);
    const cost = rng.step(40_000, 4_00_000, 5_000);
    const gain = rng.step(20_000, 2_50_000, 5_000);
    const fee = rng.step(2_000, 12_000, 1_000);
    const net = rng.step(1_000, 9_000, 1_000);
    const sale = cost + gain;
    if (fee === net || (fee + net) / gain < 0.03) return null;
    const answer = tidy(tax(gain));
    return {
      text: `${who} bought crypto coins for ${r(cost)} and sells them for ${r(sale)}. For the sale the exchange took fees of ${r(fee)}, and ${who} also paid ${r(net)} for a course on trading. What is the tax on this sale?`,
      conventions: [NOW, RATES],
      hints: ['Which of the three costs may be deducted?'],
      working: [
        { title: 'Income', text: `${r(sale)} − ${r(cost)} = ${r(gain)}` },
        { title: 'Tax', text: `${r(gain)} × ${VDA.ratePct}% = ${r((gain * VDA.ratePct) / 100)}` },
        { title: 'With cess', text: `${r((gain * VDA.ratePct) / 100)} × 1.04 = ${r(answer)}` },
      ],
      explanation: `${r(answer)}. For virtual digital assets only the cost of buying them counts. Fees for selling, courses and interest are not deducted.`,
      answer,
      errors: keyed(rng, [
        err(tax(gain - fee - net), 'Deducted fees and course as well.', 'Only the cost of the coins may be deducted.'),
        err(tax(gain - fee), 'Deducted the fees of the exchange.', 'Only the cost of the coins may be deducted.'),
        err((gain * VDA.ratePct) / 100, 'Left out the cess.', `${VDA.cessPct}% of the tax is added.`),
        err((gain * (VDA.ratePct + VDA.cessPct)) / 100, 'Added the cess to the rate.', 'It is counted on the tax and not on the income.'),
        err(tax(sale), 'Taxed the whole price.', 'The cost of the coins is deducted.'),
        err(tax(gain + fee), 'Added the fees to the income.', 'They change nothing.'),
      ], 5),
    };
  }, 40),
  check: (q) => {
    const [cost = NaN, sale = NaN] = rupeesOf(q);
    return (sale - cost) * 0.312;
  },
});

const atSource = figureTemplate({
  id: 'R22.tax-deducted-by-four-buyers',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build: patiently((rng) => {
    const small = rng.step(20_000, 48_000, 2_000);
    const firm = rng.step(12_000, 45_000, 1_000);
    const big = rng.step(60_000, 3_00_000, 10_000);
    const tiny = rng.step(4_000, 9_500, 500);
    const rows: [string, number, number][] = rng.shuffle([['A salaried person', small, VDA.smallLimit], ['A trading company', firm, VDA.limit], ['A retired person', big, VDA.smallLimit], ['A firm of architects', tiny, VDA.limit]]);
    const tds = rows.map(([, x, limit]) => deducted(x, VDA.tdsPct, limit));
    const answer = tds.reduce((a, b) => a + b, 0);
    const pct = (x: number) => (x * VDA.tdsPct) / 100;
    if (small === firm) return null;
    return {
      text: `Four buyers each buy coins once in the year, from different sellers living in India, without an exchange. A buyer deducts ${VDA.tdsPct}% tax at source. Nothing is deducted up to ${r(VDA.smallLimit)} in the year if the buyer is a person without a business, and up to ${r(VDA.limit)} for other buyers. How much tax do the four deduct together?`,
      tables: [table(['Buyer', 'Price of the coins'], rows.map(([who, x]) => [who, r(x)]))],
      conventions: [NOW],
      hints: ['Compare each price with the limit of its buyer.'],
      working: rows.map(([who, x, limit], i) => ({ title: who, text: x <= limit ? `Not above ${r(limit)}, so nothing` : `${r(x)} × ${VDA.tdsPct}% = ${r(tds[i] as number)}` })).concat({ title: 'Together', text: r(answer) }),
      explanation: `${r(answer)}. The tax is taken from the whole price, whether the seller gains or loses. In this way the tax office learns of the deal, and the seller sets the sum off against the final tax.`,
      answer,
      errors: keyed(rng, [
        err(answer + pct(small), 'Used the lower limit for the salaried person.', `Persons without a business may pay up to ${r(VDA.smallLimit)} without deducting.`),
        err(answer - pct(firm), 'Used the higher limit for the company.', `For a company the limit is ${r(VDA.limit)}.`),
        err(answer + pct(small) + pct(tiny), 'Overlooked the limits.', 'Two of the payments are not above theirs.'),
        err(pct(big - VDA.smallLimit) + pct(firm - VDA.limit), 'Deducted only on the part above the limit.', 'Above the limit, tax is deducted from the full price.'),
        err(answer + pct(tiny), 'Deducted from the small payment of the architects.', `It is not above ${r(VDA.limit)}.`),
      ], 5),
    };
  }, 40),
  check: (q) => rowsOf(q).reduce((s, row) => { const x = read(row[1]); return s + (x > (/person/.test(row[0] ?? '') ? 50_000 : 10_000) ? x / 100 : 0); }, 0),
});

const noSetOff = figureTemplate({
  id: 'R22.tax-with-a-loss-beside-a-gain',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build: patiently((rng) => {
    const who = rng.pick(NAMES);
    const coins = rng.shuffle(['Coin A', 'Coin B', 'Art token']);
    const gains = [rng.step(40_000, 1_80_000, 5_000), rng.step(15_000, 90_000, 5_000)] as const;
    const loss = rng.step(20_000, 1_00_000, 5_000);
    const deals = [0, 1, 2].map((i) => { const cost = rng.step(1_20_000, 4_00_000, 10_000); return { cost, sale: i < 2 ? cost + (gains[i] as number) : cost - loss }; });
    const rows = rng.shuffle(deals.map((d, i) => [coins[i] as string, r(d.cost), r(d.sale)]));
    const income = assetIncome(deals);
    const answer = tidy(tax(income));
    if (loss >= income || gains[0] === gains[1] || loss === gains[0] || loss === gains[1]) return null;
    return {
      text: `${who} sold three virtual digital assets in the same year. What is the tax on them?`,
      tables: [table(['Asset', 'Bought for', 'Sold for'], rows)],
      conventions: [NOW, RATES],
      hints: ['What does a loss on one coin do to the gain on another?'],
      working: [
        { title: 'Gains', text: `${r(gains[0])} + ${r(gains[1])} = ${r(income)}` },
        { title: 'Loss', text: `${r(loss)} may not be set off, not even against another coin` },
        { title: 'Tax with cess', text: `${r(income)} × ${VDA.ratePct}% × 1.04 = ${r(answer)}` },
      ],
      explanation: `${r(answer)}. The loss of ${r(loss)} helps neither now nor later, as it cannot be carried forward. ${who} pays tax on ${r(income)}, although only ${r(income - loss)} was earned in all.`,
      answer,
      errors: keyed(rng, [
        err(tax(income - loss), 'Set the loss off against the gains.', 'For virtual digital assets no loss is set off.'),
        err((income * VDA.ratePct) / 100, 'Left out the cess.', `${VDA.cessPct}% of the tax is added.`),
        err(tax(gains[0]), 'Taxed only the larger gain.', 'Both gains count.'),
        err(tax(income + loss), 'Added the loss to the gains.', 'It counts as nothing.'),
        err((income * (VDA.ratePct + VDA.cessPct)) / 100, 'Added the cess to the rate.', 'It is counted on the tax.'),
        err(tax(income) * 1.04, 'Counted the cess twice.', 'It is due once.'),
      ], 5),
    };
  }, 60),
  check: (q) => rowsOf(q).reduce((s, row) => s + Math.max(0, read(row[2]) - read(row[1])), 0) * 0.312,
});

const balance = figureTemplate({
  id: 'R22.tax-still-to-be-paid',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build: patiently((rng) => {
    const who = rng.pick(NAMES);
    const sale = rng.step(2_00_000, 9_00_000, 10_000);
    const gain = rng.step(50_000, 3_00_000, 10_000);
    const cost = sale - gain;
    if (cost < 60_000 || sale / gain > 7) return null;
    const tds = deducted(sale, VDA.tdsPct, VDA.limit);
    const due = tidy(tax(gain));
    const answer = tidy(due - tds);
    return {
      text: `${who} sells crypto coins on an exchange for ${r(sale)}. They had cost ${r(cost)}. The exchange deducts ${VDA.tdsPct}% tax at source from the price. How much tax on this sale is still to be paid with the return?`,
      conventions: [NOW, RATES],
      hints: ['The final tax is on the gain, the deduction on the price.'],
      working: [
        { title: 'Tax due', text: `(${r(sale)} − ${r(cost)}) × ${VDA.ratePct}% × 1.04 = ${r(due)}` },
        { title: 'Deducted', text: `${r(sale)} × ${VDA.tdsPct}% = ${r(tds)}` },
        { title: 'Still to pay', text: `${r(due)} − ${r(tds)} = ${r(answer)}` },
      ],
      explanation: `${r(answer)}. The deduction is a part of the tax paid early and no tax of its own. If the coins had been sold at a loss, it would come back with the return.`,
      answer,
      errors: keyed(rng, [
        err(due, 'Left out the tax deducted.', 'It is set off against the tax due.'),
        err(due - (gain * VDA.tdsPct) / 100, 'Took the deduction on the gain.', 'It is taken from the full price.'),
        err(due + tds, 'Added the deduction.', 'It has been paid already and lowers the rest.'),
        err((gain * VDA.ratePct) / 100 - tds, 'Left out the cess.', `${VDA.cessPct}% of the tax is added.`),
        err(tax(gain - tds), 'Deducted the tax at source from the gain.', 'It is taken from the tax and not from the income.'),
        err(due - 2 * tds, 'Took off the deduction twice.', 'It was made once.'),
      ], 5),
    };
  }, 60),
  check: (q) => {
    const [sale = NaN, cost = NaN] = rupeesOf(q);
    return 0.312 * (sale - cost) - 0.01 * sale;
  },
});

const trueShare = figureTemplate({
  id: 'R22.part-of-the-real-profit-that-goes-in-tax',
  conceptId: 'c6',
  difficulty: 'complex',
  format: PERCENT,
  build: patiently((rng) => {
    const who = rng.pick(NAMES);
    const gain = rng.step(1_00_000, 6_00_000, 20_000);
    const loss = rng.step(20_000, 2_60_000, 10_000);
    const fees = rng.step(5_000, 30_000, 1_000);
    const real = gain - loss - fees;
    if (real < gain * 0.35 || loss < gain * 0.1) return null;
    const due = tidy(tax(gain));
    const answer = (due / real) * 100;
    if (!clear(answer) || answer > 90) return null;
    const pct = (x: number) => (x / real) * 100;
    return {
      text: `In one year ${who} gains ${r(gain)} on one crypto coin, loses ${r(loss)} on another, and pays ${r(fees)} in fees to the exchange for selling. Which part of the profit that is really left before tax goes in tax?`,
      conventions: [NOW, RATES],
      hints: ['Find the tax first, by the rules. Then find what was really earned.'],
      working: [
        { title: 'Tax', text: `${r(gain)} × ${VDA.ratePct}% × 1.04 = ${r(due)}` },
        { title: 'Real profit', text: `${r(gain)} − ${r(loss)} − ${r(fees)} = ${r(real)}` },
        { title: 'Part', text: `${r(due)} ÷ ${r(real)} = ${toDecimals(answer, 2)}%` },
      ],
      explanation: `${toDecimals(answer, 2)}%, and not 31.2%. Losses and fees do not lower the tax. So the burden on the real profit grows with each losing deal.`,
      answer,
      errors: keyed(rng, [
        err(31.2, 'Took the rate with cess for the part.', 'The tax is on the gain alone, and the real profit is smaller.'),
        err(pct((gain * VDA.ratePct) / 100), 'Left out the cess.', `${VDA.cessPct}% of the tax is added.`),
        err((due / (gain - loss)) * 100, 'Left out the fees.', 'They were paid as well, so less is left.'),
        err((due / (gain - fees)) * 100, 'Left out the loss.', 'It has lowered the real profit.'),
        err(pct(tax(gain + fees)), 'Taxed the fees as well.', 'They change nothing in the income.'),
        err((due / (real - fees)) * 100, 'Took off the fees twice.', 'They were paid once.'),
      ], 5),
    };
  }, 100),
  check: (q) => {
    const [g = NaN, l = NaN, f = NaN] = rupeesOf(q);
    return (g * 31.2) / (g - l - f);
  },
});

const building = figureTemplate({
  id: 'R22.income-of-tokens-on-a-building',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build: patiently((rng) => {
    const tokens = rng.pick([10_000, 20_000, 25_000, 50_000]);
    const price = rng.pick([1_000, 2_000, 2_500]);
    const held = rng.step(20, 200, 10);
    const value = tokens * price;
    const rent = tidy((value * rng.pick([8, 9, 10])) / 100);
    const costPct = rng.pick([15, 20, 25, 30]);
    const costs = (rent * costPct) / 100;
    const answer = tidy(tokenIncome(rent, costs, tokens, held));
    if (!Number.isInteger(answer)) return null;
    return {
      text: `A warehouse worth ${r(value)} is held by a company, which sells ${r(tokens).slice(2)} tokens at ${r(price)} each. Each token gives a right to the same part of the net rent. The rent is ${r(rent)} a year, and ${costPct}% of it goes into upkeep and administration. What does the holder of ${held} tokens get in a year?`,
      hints: ['Net rent first, then one token, then all.'],
      working: [
        { title: 'Net rent', text: `${r(rent)} × ${100 - costPct}% = ${r(rent - costs)}` },
        { title: 'One token', text: `${r(rent - costs)} ÷ ${r(tokens).slice(2)} = ₹ ${toDecimals((rent - costs) / tokens, 2)}` },
        { title: `${held} tokens`, text: r(answer) },
      ],
      explanation: `${r(answer)}. A token splits a large asset into small parts that can change hands quickly. It does not make the building better: rent, upkeep and the law behind the right decide.`,
      answer,
      errors: keyed(rng, [
        err(tokenIncome(rent, 0, tokens, held), 'Left out upkeep and administration.', `${costPct}% of the rent is used up.`),
        err(tokenIncome(costs, 0, tokens, held), 'Shared out the costs in place of the rest.', 'The holders get what is left after them.'),
        err(answer / 2, 'Halved the income.', 'The full net rent is shared out.'),
        err(tokenIncome(rent, costs / 2, tokens, held), 'Took off half of the costs.', 'All of them come first.'),
        err(tokenIncome(rent, costs * 1.5, tokens, held), 'Took off too much for costs.', `Only ${costPct}% is used up.`),
      ], 5),
    };
  }, 60),
  check: (q) => {
    const [, , rent = NaN] = rupeesOf(q);
    const tokens = Number((/sells ([\d,]+) tokens/.exec(q.prompt.text)?.[1] ?? '').replace(/,/g, ''));
    return ((rent * (100 - (percents(q)[0] as number))) / 100 / tokens) * grab(q, /holder of (\d+) tokens/);
  },
});

const forced = figureTemplate({
  id: 'R22.fall-that-triggers-the-sale-of-the-coins',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PERCENT,
  build: patiently((rng) => {
    const coins = rng.step(3_00_000, 12_00_000, 50_000);
    const loan = rng.step(1_00_000, 6_00_000, 20_000);
    const cover = rng.pick([120, 125, 130, 140, 150]);
    const answer = fallToSale(coins, loan, cover);
    if (answer < 15 || answer > 65 || !clear(answer)) return null;
    return {
      text: `On a lending platform run by programs, a user locks up coins worth ${r(coins)} and borrows stablecoins worth ${r(loan)}. As soon as the coins are worth only ${cover}% of the loan, the program sells them. By how many percent may the coins fall until then?`,
      conventions: ['The stablecoins keep their value, and interest is left out.'],
      hints: ['At which value of the coins does the program sell?'],
      working: [
        { title: 'Value at the sale', text: `${r(loan)} × ${cover}% = ${r((loan * cover) / 100)}` },
        { title: 'Fall', text: `(${r(coins)} − ${r((loan * cover) / 100)}) ÷ ${r(coins)} = ${toDecimals(answer, 2)}%` },
      ],
      explanation: `${toDecimals(answer, 2)}%. No bank and no court are asked, as the program sells by itself. If many programs sell on the same day, the price falls further and sets off the next sales.`,
      answer,
      errors: keyed(rng, [
        err(100 - (loan / coins) * 100, 'Took the loan itself for the point of sale.', `The program sells at ${cover}% of the loan.`),
        err((loan * cover) / coins, 'Took the value left for the fall.', 'The fall is the rest up to 100%.'),
        ...(answer < 45 ? [err(((coins - (loan * cover) / 100) / ((loan * cover) / 100)) * 100, 'Divided by the value at the sale.', 'A fall is counted from the value at the start.')] : []),
        err((loan / coins) * 100, 'Took the loan as a part of the coins.', 'The question is how far the coins may fall.'),
        err(answer / 2, 'Halved the fall.', 'The room is used up fully before the program sells.'),
      ], 4),
    };
  }, 80),
  check: (q) => {
    const [c = NaN, l = NaN] = rupeesOf(q);
    return ((c - (l * (percents(q)[0] as number)) / 100) / c) * 100;
  },
});

const run = figureTemplate({
  id: 'R22.what-is-left-after-a-run-on-a-stablecoin',
  conceptId: 'c4',
  difficulty: 'complex',
  format: CENTS,
  build: patiently((rng) => {
    const issued = rng.step(100, 400, 20);
    const cash = tidy((issued * rng.pick([10, 15, 20, 25])) / 100);
    const bonds = tidy(issued - cash);
    const bondPct = rng.pick([88, 90, 92, 94, 95]);
    const redeemed = tidy((issued * rng.pick([40, 50, 60, 65, 70])) / 100);
    const s = { cash, bonds, bondPct, issued, redeemed };
    const answer = leftPerToken(s);
    if (answer < 40 || Math.abs(((answer * 10) % 1) - 0.5) < 0.03) return null;
    const value = tidy(cash + (bonds * bondPct) / 100);
    return {
      text: `${issued} million stablecoins are in use, each promised to be worth one dollar. Behind them stand $ ${cash} million in a bank and bonds with a book value of $ ${bonds} million. After a rumour, holders of ${redeemed} million coins ask for their dollars and get one dollar for each. The bonds must all be sold in haste, at ${bondPct}% of their book value. How much is left behind each of the other coins?`,
      hints: ['Who is paid in full, and out of what?'],
      working: [
        { title: 'Reserve when sold', text: `${cash} + ${bonds} × ${bondPct}% = $ ${toDecimals(value, 2)} million` },
        { title: 'After the first holders', text: `${toDecimals(value, 2)} − ${redeemed} = $ ${toDecimals(value - redeemed, 2)} million` },
        { title: 'For each coin left', text: `${toDecimals(value - redeemed, 2)} ÷ ${tidy(issued - redeemed)} = $ ${toDecimals(answer / 100, 3)}, or ${toDecimals(answer, 1)} cents` },
      ],
      explanation: `${toDecimals(answer, 1)} cents. Who comes first gets all, and the last ones bear the loss. This is why holders run at the first rumour, and why rules ask for a reserve in cash and very short, safe papers.`,
      answer,
      errors: keyed(rng, [
        err((value / issued) * 100, 'Spread the loss over all coins.', 'The first holders were paid in full, so the others bear all of it.'),
        err(100, 'Took the bonds at book value.', `They bring ${bondPct}% only.`),
        err(bondPct, 'Took the price of the bonds for the worth of a coin.', 'Cash and the first payments count too.'),
        err(((value - redeemed) / issued) * 100, 'Divided by all coins once issued.', `${redeemed} million coins are gone.`),
        err(Math.max(1, 100 - ((100 - answer) * redeemed) / issued), 'Shared the loss with those who were paid.', 'They have their full dollar.'),
      ], 4),
    };
  }, 100),
  check: (q) => {
    const issued = grab(q, /^(\d+) million/);
    const cash = grab(q, /stand \$ ([\d.]+) million/);
    const bonds = grab(q, /book value of \$ ([\d.]+) million/);
    const gone = grab(q, /holders of ([\d.]+) million/);
    // The full loss on the bonds falls on the coins that are left.
    return 100 - (((100 - (percents(q)[0] as number)) / 100) * bonds + (issued - cash - bonds)) / (issued - gone) * 100;
  },
});

export const figureTemplates: Template[] = [oneSale, atSource, noSetOff, balance, trueShare, building, forced, run].map((t) => twoMarks(t as Template));
