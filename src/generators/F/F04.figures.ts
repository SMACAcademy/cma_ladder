/** F04 templates with figures: a lender's margin, a night with the central bank, deposit cover, the test for an NBFC, a premium and two pensions. */
import { table } from '@/content/rich';
import { toDecimals, roundTo } from '@/engine/math/round';
import type { Template } from '../api';
import { RUPEES, computedTextTemplate, count, err, figureTemplate, grab, percents, pickCompany, readNumber, rupees, twoMarks } from './F03.shared';

const LAKH = 100_000;
const CRORE = 10_000_000;
const cell = (q: { prompt: { tables?: { rows: string[][] }[] } }, label: string, col = 1): number =>
  readNumber(q.prompt.tables?.flatMap((t) => t.rows).find((r) => r[0] === label)?.[col]);

const margin = figureTemplate({
  id: 'F04.what-a-lender-keeps',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const taken = rng.int(4, 30) * 10 * LAKH;
    const [d, l] = [rng.int(5, 8), rng.int(10, 15)];
    const out = rng.pick([75, 80, 85, 90]);
    const costs = rng.int(4, 30) * 10_000;
    const lent = (taken * out) / 100;
    const [earned, paid] = [(lent * l) / 100, (taken * d) / 100];
    const answer = earned - paid - costs;
    if (answer < 50_000) return null;
    return {
      text: `A small finance company has taken deposits of ${rupees(taken)} at ${d}% a year. It has lent ${out}% of this sum at ${l}% a year, and the rest lies idle. Running costs are ${rupees(costs)} a year. What does the company keep in a year?`,
      conventions: ['All loans are paid on time. Ignore tax.'],
      hints: ['Interest is paid on the whole sum taken, but earned on the part that is lent.'],
      working: [
        { title: 'Interest earned', text: `${rupees(lent)} × ${l}% = ${rupees(earned)}` },
        { title: 'Interest paid', text: `${rupees(taken)} × ${d}% = ${rupees(paid)}` },
        { title: 'Kept', text: `${rupees(earned)} − ${rupees(paid)} − ${rupees(costs)} = ${rupees(answer)}` },
      ],
      explanation: `The margin between the two rates has to pay for idle money and running costs. ${rupees(answer)} is left.`,
      answer,
      errors: [
        err(Math.round((taken * (l - d)) / 100 - costs), 'Took the whole sum as lent.', `Only ${out}% earns interest.`, true),
        err(earned - paid, 'Left out the running costs.', 'Staff and offices have to be paid from the margin.'),
        err(Math.round((lent * (l - d)) / 100 - costs), 'Paid interest only on the part that was lent.', 'Depositors are paid for the idle part too.'),
        err(earned - costs, 'Left out the interest paid to depositors.', 'Deposits are not free money.'),
        err(Math.round(answer - ((taken - lent) * d) / 100), 'Took off the interest on the idle part a second time.', 'The interest paid on the whole sum covers the idle part already.'),
        err(Math.round(((earned - paid) * out) / 100 - costs), `Took ${out}% of the margin again.`, 'The interest earned was worked out on the part that is lent. No more has to come off.'),
      ],
    };
  },
  check: (q) => {
    const [d, out, l] = percents(q) as [number, number, number];
    const taken = grab(q, /deposits of ₹ ([\d,]+)/);
    return (taken * out * l) / 10_000 - (taken * d) / 100 - grab(q, /costs are ₹ ([\d,]+)/);
  },
});

const overnight = figureTemplate({
  id: 'F04.a-few-nights-at-the-standing-facility',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const repo = rng.pick([5, 5.25, 5.5, 5.75, 6, 6.25, 6.5, 7]);
    const gap = 0.25;
    const sum = rng.int(4, 90) * 10;
    const nights = rng.int(2, 6);
    const short = rng.pick([true, false]);
    const use = short ? repo + gap : repo - gap;
    const cost = (r: number, n = nights, base = 365) => Math.round((sum * CRORE * r * n) / (100 * base));
    const answer = cost(use);
    const [word, other] = short ? ['borrows', repo - gap] : ['places', repo + gap];
    return {
      text: `Suppose the repo rate is ${repo}% a year. The Reserve Bank lends overnight at the marginal standing facility (MSF) for ${gap}% more than the repo rate. It takes in money overnight at the standing deposit facility (SDF) for ${gap}% less. A bank ${word} ₹ ${sum} crore ${short ? 'under the MSF' : 'in the SDF'} for ${nights} nights. How much interest ${short ? 'does it pay' : 'does it earn'}?`,
      conventions: ['Use simple interest and a year of 365 days, and round to the nearest rupee.'],
      hints: [short ? 'Is the emergency window dearer or cheaper than the repo rate?' : 'Does the Reserve Bank pay more or less than the repo rate on money left with it?'],
      working: [
        { title: 'Rate', text: `${repo}% ${short ? '+' : '−'} ${gap}% = ${roundTo(use, 2)}%` },
        { title: 'Interest', text: `₹ ${sum} crore × ${roundTo(use, 2)}% × ${nights} ÷ 365 = ${rupees(answer)}` },
      ],
      explanation: `${short ? 'The MSF is the ceiling of the band for overnight rates' : 'The SDF is the floor of the band for overnight rates'}, so the rate is ${roundTo(use, 2)}% and the interest ${rupees(answer)}.`,
      answer,
      errors: [
        err(cost(repo), 'Used the repo rate itself.', `The ${short ? 'MSF is dearer' : 'SDF pays less'} than the repo rate.`, true),
        err(cost(other), 'Took the wrong side of the band.', `The ${short ? 'MSF stands above' : 'SDF stands below'} the repo rate.`),
        err(cost(use, 1), 'Counted one night only.', `The money is used for ${nights} nights.`),
        err(cost(use, nights, 360), 'Used a year of 360 days.', 'Interest in the rupee money market is counted on 365 days.'),
        err(cost(use, nights + 1), 'Counted one night too many.', 'Count the nights, and not the first and the last day.'),
      ],
    };
  },
  check: (q) => {
    const [repo, gap] = percents(q) as [number, number];
    const r = q.prompt.text.includes('borrows') ? repo + gap : repo - gap;
    return Math.round((grab(q, /₹ (\d+) crore/) * CRORE * r * grab(q, /for (\d+) nights/)) / 36_500);
  },
});

const insured = figureTemplate({
  id: 'F04.deposits-covered-by-insurance',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const limit = 5 * LAKH;
    const a = [rng.int(8, 40) * 10_000, rng.int(20, 60) * 10_000] as const;
    const interest = rng.int(4, 30) * 1000;
    const b = rng.int(10, 44) * 10_000;
    const c = rng.int(1, 9) * 10_000;
    const inA = a[0] + a[1] + interest;
    if (inA <= limit + 20_000 || b + c >= limit) return null;
    const answer = limit + b + c;
    const every = inA + b + c;
    return {
      text: 'Farida holds these deposits in India, all in Farida’s own name. Each bank is a separate insured bank. Deposit insurance pays up to ₹ 5,00,000 for one depositor in one bank. If both banks failed on the same day, how much would the insurance pay?',
      tables: [table(['Deposit', 'Bank Uttara', 'Bank Dakshin'], [
        ['Savings account', rupees(a[0]), rupees(c)],
        ['Fixed deposit', rupees(a[1]), rupees(b)],
        ['Interest due on the fixed deposit', rupees(interest), 'Nil'],
      ])],
      conventions: ['The limit is the one in force in December 2026. It covers the deposit and the interest due on it. Farida owes nothing to either bank.'],
      hints: ['Add up the accounts within each bank first. Then apply the limit to each bank.'],
      working: [
        { title: 'Bank Uttara', text: `${rupees(a[0])} + ${rupees(a[1])} + ${rupees(interest)} = ${rupees(inA)}, so the limit of ${rupees(limit)} applies` },
        { title: 'Bank Dakshin', text: `${rupees(c)} + ${rupees(b)} = ${rupees(b + c)}, below the limit` },
        { title: 'Total', text: `${rupees(limit)} + ${rupees(b + c)} = ${rupees(answer)}` },
      ],
      explanation: `Accounts of one person in the same bank share one limit, but each bank has its own. The insurance pays ${rupees(answer)}.`,
      answer,
      errors: [
        err(limit, 'Applied one limit to both banks together.', 'The limit holds for each bank separately.', true),
        err(every, 'Took all deposits as covered.', `${rupees(inA - limit)} in Bank Uttara lies above the limit.`),
        err(Math.min(a[0], limit) + Math.min(a[1], limit) + b + c, 'Applied the limit to each account.', 'Accounts in one bank, held in the same name and right, are added up.'),
        err(2 * limit, 'Paid the full limit for each bank.', 'Insurance pays what is held, up to the limit, and no more.'),
        err(limit + b, 'Left out the savings account in Bank Dakshin.', 'Savings accounts are covered as well.'),
      ],
    };
  },
  check: (q) => {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const bank = (c: number) => rows.reduce((s, r) => s + (r[c] === 'Nil' ? 0 : readNumber(r[c])), 0);
    const limit = grab(q, /up to ₹ ([\d,]+)/);
    return Math.min(limit, bank(1)) + Math.min(limit, bank(2));
  },
});

const said = (nbfc: boolean, assets: number, income: number): string => `${nbfc ? 'Yes' : 'No'}: ${assets}% of assets, ${income}% of income`;
const fiftyTest = computedTextTemplate({
  id: 'F04.is-it-an-nbfc-by-the-two-tests',
  conceptId: 'c5',
  difficulty: 'medium',
  build(rng) {
    const net = rng.int(4, 18) * 50;
    const soft = Math.round((net * rng.pick([0.1, 0.25])));
    const [a, i] = [rng.int(38, 80), rng.int(36, 85)];
    const income = rng.int(2, 9) * 50;
    const [fin, finIncome] = [(net * a) / 100, (income * i) / 100];
    const all = net + soft;
    const crude = Math.round((fin / all) * 100);
    if (![soft, fin, finIncome].every(Number.isInteger) || a === i || crude === a || crude === i || [a, i, crude].some((x) => Math.abs(x - 50) < 2)) return null;
    const nbfc = a > 50 && i > 50;
    return {
      text: `${pickCompany(rng)} lends money and also trades in goods. Its last audited figures are shown. Is the company a non-banking financial company by the two tests of the Reserve Bank?`,
      tables: [table(['Item', '₹ crore'], [
        ['Total assets', count(all)],
        ['Intangible assets, included above', count(soft)],
        ['Financial assets', count(fin)],
        ['Gross income', count(income)],
        ['Income from financial assets', count(finIncome)],
      ])],
      conventions: ['Both must be more than 50%: financial assets as a share of total assets less intangible assets, and income from them as a share of gross income.'],
      hints: ['Take the intangible assets off first. Then look at both shares.'],
      working: [
        { title: 'Assets', text: `${count(fin)} ÷ (${count(all)} − ${count(soft)}) = ${a}%` },
        { title: 'Income', text: `${count(finIncome)} ÷ ${count(income)} = ${i}%` },
        { title: 'Result', text: nbfc ? 'Both are above 50%' : a <= 50 && i <= 50 ? 'Neither is above 50%' : `Only the share of ${a > 50 ? 'assets' : 'income'} is above 50%` },
      ],
      explanation: nbfc ? 'Both shares are above 50%, so finance is the principal business and the company is an NBFC.' : 'Both shares must be above 50%. As this is not so, the company is not an NBFC by these tests.',
      correct: said(nbfc, a, i),
      errors: [
        err(said(!nbfc, a, i), 'Drew the wrong conclusion from the right figures.', nbfc ? 'Both tests are met, and no more is asked.' : 'Meeting one test, or none, is not enough.', true),
        err(said(crude > 50 && i > 50, crude, i), 'Left the intangible assets in the total.', 'The share is taken of total assets less intangible assets.'),
        err(said(nbfc, i, a), 'Exchanged the two shares.', 'Work out assets and income one after the other.'),
        err(said(!(crude > 50 && i > 50), crude, i), 'Left the intangible assets in, and misread the tests.', 'Both shares must be above 50%, on assets without intangibles.'),
      ],
    };
  },
  check: (q) => {
    const c = (l: string) => cell(q, l);
    const a = Math.round((100 * c('Financial assets')) / (c('Total assets') - c('Intangible assets, included above')));
    const i = Math.round((100 * c('Income from financial assets')) / c('Gross income'));
    return said(a > 50 && i > 50, a, i);
  },
});

const premium = figureTemplate({
  id: 'F04.premium-from-shared-losses',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const homes = rng.pick([2000, 4000, 5000, 8000, 10_000, 20_000]);
    const claims = rng.int(3, 30);
    const size = rng.int(3, 20) * 50_000;
    const load = rng.pick([10, 20, 25, 30, 40, 50]);
    const pure = (claims * size) / homes;
    const answer = pure * (1 + load / 100);
    const wrong = pure / (1 - load / 100);
    if (!Number.isInteger(pure) || !Number.isInteger(answer) || pure < 200) return null;
    return {
      text: `An insurer covers ${count(homes)} homes against fire. From long records it expects ${claims} homes to burn in a year, with a loss of ${rupees(size)} each. To the expected loss for each home it adds ${load}% of that loss for expenses and safety. What premium does each home pay a year?`,
      hints: ['Share the expected losses of the year among all the homes first.'],
      working: [
        { title: 'Expected loss for each home', text: `${claims} × ${rupees(size)} ÷ ${count(homes)} = ${rupees(pure)}` },
        { title: 'Premium', text: `${rupees(pure)} + ${load}% of ${rupees(pure)} = ${rupees(answer)}` },
      ],
      explanation: `The many pay for the losses of the few. Each home pays ${rupees(answer)}.`,
      answer,
      errors: [
        err(pure, 'Left out the addition for expenses and safety.', 'An insurer that charges only the expected loss cannot pay its staff.', true),
        err(Math.round(wrong), 'Took the addition as a share of the premium.', 'It is stated as a share of the expected loss.'),
        err((pure * load) / 100, 'Gave the addition alone.', 'The expected loss itself has to be covered as well.'),
        err(pure * (1 - load / 100), 'Took the addition away.', 'Expenses raise the premium.'),
        err(Math.round(size / homes), 'Shared out a single loss.', `The insurer expects ${claims} such losses.`),
      ],
    };
  },
  check: (q) => {
    const pure = (grab(q, /expects (\d+) homes/) * grab(q, /loss of ₹ ([\d,]+) each/)) / grab(q, /covers ([\d,]+) homes/);
    return Math.round(pure * (1 + (percents(q)[0] as number) / 100));
  },
});

const lastPay = figureTemplate({
  id: 'F04.pension-tied-to-last-pay',
  conceptId: 'c7',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const base = rng.pick([50, 60, 70, 80]);
    const [years, cap] = [rng.int(12, 38), rng.pick([30, 33, 35])];
    const pay = rng.int(16, 90) * base * 25;
    const counted = Math.min(years, cap);
    const answer = (pay * counted) / base;
    const over = years > cap;
    return {
      text: `The pension plan of ${pickCompany(rng)} promises a monthly pension of 1/${base} of the last monthly pay for each year of service. At most ${cap} years count. Joseph retires after ${years} years with a last pay of ${rupees(pay)} a month. What is the monthly pension?`,
      hints: ['How many years count? What does each of them bring?'],
      working: [
        { title: 'For each year', text: `${rupees(pay)} ÷ ${base} = ${rupees(pay / base)}` },
        { title: 'Pension', text: `${counted} years × ${rupees(pay / base)} = ${rupees(answer)}` },
      ],
      explanation: `In a defined benefit plan a formula fixes the pension, whatever the investments earn. Here it gives ${rupees(answer)}${over ? `, as only ${cap} years count` : ''}.`,
      answer,
      errors: [
        err((pay * (over ? years : cap)) / base, over ? 'Counted every year of service.' : 'Took the highest number of years allowed.', over ? `The plan stops at ${cap} years.` : `Joseph has served ${years} years.`, true),
        err((pay * (counted - 1)) / base, 'Lost a year of service.', `${counted} years count.`),
        err((pay * (counted + 1)) / base, 'Counted a year too many.', `${counted} years count.`),
        err(Math.round((pay * counted) / (base + 10)), 'Used another fraction of the pay.', `The plan gives 1/${base} for each year.`),
        err(Math.round((pay * counted) / 100), 'Read each year as 1% of the pay.', `The plan gives 1/${base} for each year.`),
      ],
    };
  },
  check: (q) => (grab(q, /last pay of ₹ ([\d,]+)/) * Math.min(grab(q, /after (\d+) years/), grab(q, /At most (\d+)/))) / grab(q, /1\/(\d+)/),
});

const FUND = [[8, 20, 45.762], [8, 25, 73.106], [8, 30, 113.283], [9, 20, 51.16], [9, 25, 84.701], [9, 30, 136.308], [10, 20, 57.275], [10, 25, 98.347], [10, 30, 164.494]] as const;
const fundPension = figureTemplate({
  id: 'F04.pension-from-a-saved-fund',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [r, n, f] = rng.pick(FUND);
    const yearly = rng.int(4, 20) * 10_000;
    const share = rng.pick([40, 50, 60, 75]);
    const pays = rng.int(5, 8);
    const fund = yearly * f;
    const month = (x: number) => Math.round((x * pays) / 1200);
    const used = (fund * share) / 100;
    const answer = month(used);
    return {
      text: `Under a defined contribution plan, ${rupees(yearly)} is paid in for Gurpreet at the end of each year for ${n} years, and the money earns ${r}% a year. The future value of ₹ 1 a year is ${toDecimals(f, 3)}. On retiring, Gurpreet uses ${share}% of the fund to buy an annuity and takes the rest in cash. The annuity pays ${pays}% of its price a year, in equal monthly parts. What is the monthly pension?`,
      conventions: ['Ignore tax and charges. Round the pension to the nearest rupee.'],
      hints: ['Fund first, then the part used for the annuity, then one month’s share of the yearly pension.'],
      working: [
        { title: 'Fund', text: `${rupees(yearly)} × ${toDecimals(f, 3)} = ${rupees(fund)}` },
        { title: 'Spent on the annuity', text: `${share}% of ${rupees(fund)} = ${rupees(used)}` },
        { title: 'Pension', text: `${rupees(used)} × ${pays}% ÷ 12 = ${rupees(answer)} a month` },
      ],
      explanation: `The pension depends on what was paid in, what it earned and the annuity rate on the day of retirement. It comes to ${rupees(answer)} a month.`,
      answer,
      errors: [
        err(month(fund), 'Turned the whole fund into a pension.', `Only ${share}% buys the annuity.`, true),
        err(month(fund - used), 'Used the part taken in cash.', `The annuity is bought with ${share}% of the fund.`),
        err(month((yearly * n * share) / 100), 'Left out what the fund earned.', `Each contribution grows at ${r}% a year.`),
        err(Math.round((used * r) / 1200), 'Used the rate that the fund had earned.', `The annuity pays ${pays}% of its price.`),
        err(Math.round((used * (pays + 1)) / 1200), 'Read the annuity rate too high.', `The annuity pays ${pays}% of its price.`),
      ],
    };
  },
  check: (q) => {
    const [, share, pays] = percents(q) as [number, number, number];
    return Math.round((grab(q, /plan, ₹ ([\d,]+)/) * grab(q, /a year is ([\d.]+\d)/) * share * pays) / 120_000);
  },
});

export const figureTemplates: Template[] = [margin, premium, lastPay, overnight, fiftyTest, insured, fundPension].map((t) => twoMarks(t as Template));
