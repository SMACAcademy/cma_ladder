/** R11.d1: a balance of payments is drawn up from a mixed list, down to the reserves, and then judged. Amounts in $ billion. */
import type { Rng } from '@/generators/rng';
import { currentAccount, monthsOfImports, reserveChange } from '@/engine/markets/payments';
import { toDecimals } from '@/engine/math/round';
import type { DeskSheet } from '../types';
import { plainCheck } from '../P11/finance.kit';
import { patient } from '../P16/K16.kit';
import { agrees, step, unitsFor } from './kit';

const LAND = ['Aruvania', 'Belmora', 'Corvina', 'Daluria', 'Estovia', 'Farunda', 'Gavaria', 'Hestonia'] as const;
const ITEMS = {
  exports: 'Goods exported', imports: 'Goods imported', soft: 'Software and other services sold abroad', travel: 'Services bought from abroad',
  interest: 'Interest and dividends paid to foreigners', earned: 'Interest and dividends received', home: 'Money sent home by workers abroad',
  plants: 'Factories built by foreign companies, net', funds: 'Shares and bonds bought by foreign funds, net', short: 'Foreign deposits of up to a year, net', long: 'Long loans repaid to foreign banks, less new ones',
} as const;
type Key = keyof typeof ITEMS;
const wide = (x: number) => (x < 0 ? `(${-x})` : String(x));

function build(rng: Rng): DeskSheet | null {
  const land = rng.pick(LAND);
  const v: Record<Key, number> = {
    exports: rng.int(180, 420), imports: rng.int(260, 620), soft: rng.int(80, 260), travel: rng.int(50, 170), interest: rng.int(30, 80), earned: rng.int(8, 28),
    home: rng.int(20, 110), plants: rng.int(8, 48), funds: rng.int(5, 45), short: rng.int(5, 45), long: rng.int(3, 18),
  };
  const [goods, services, primary] = [v.exports - v.imports, v.soft - v.travel, v.earned - v.interest];
  const current = currentAccount({ goods, services, primary, secondary: v.home });
  const capital = v.plants + v.funds + v.short - v.long;
  const errors = rng.pick([-1, 1]) * rng.int(2, 7);
  const rise = reserveChange({ current, capital, errors });
  const start = rng.int(120, 480);
  const price = rng.pick([-1, 1]) * rng.int(3, 14);
  const end = start + rise + price;
  if (goods >= -20 || services <= 10 || current > -8 || current < -70 || rise < 5 || rise > 45 || new Set([v.plants, v.funds, v.short]).size < 3) return null;
  const months = toDecimals(monthsOfImports(end, v.imports), 1);
  const hot = v.funds + v.short;
  const shaky = hot > v.plants;
  const order = rng.shuffle(Object.keys(ITEMS) as Key[]);
  const words = `${shaky ? 'Most' : 'The smaller part'} of the inflow, $ ${hot} billion against $ ${v.plants} billion, is money that can leave quickly`;
  return {
    prompt: {
      text: `The central bank of ${land} has collected these figures for one year, in no special order. Errors and omissions came to ${errors < 0 ? 'minus' : 'plus'} $ ${Math.abs(errors)} billion. The reserves were $ ${start} billion at the beginning of the year. Through changes in prices and exchange rates they ${price > 0 ? 'gained' : 'lost'} $ ${Math.abs(price)} billion in value during the year.\n\n(a) Draw up the current account and the capital and financial account.\n(b) By how much did the reserves change through payments, and where did they stand at the end of the year?\n(c) For how many months of this year’s imports of goods do the reserves last?\n(d) The finance minister says: “Our reserves have grown. This proves that we earn enough abroad.” Judge this in two points.`,
      tables: [{ caption: 'Payments of the year ($ billion)', head: ['Item', 'Amount'], rows: order.map((k) => [ITEMS[k], String(v[k])]) }],
    },
    conventions: ['Direct and portfolio investment, loans and deposits stand together in the capital and financial account. A plus is an inflow. Give months to one decimal place.'],
    checkpoints: [
      plainCheck('trade', 'Deficit in goods ($ billion)', -goods, 'Exports less imports of goods, and nothing else.'),
      plainCheck('current', 'Deficit on current account ($ billion)', -current, 'Four parts: goods, services, income and money sent home.', (o) => (o.trade ?? 0) - services - primary - v.home),
      plainCheck('capital', 'Net inflow on the capital and financial account ($ billion)', capital, 'Three inflows and one outflow. The repayment of loans is the outflow.'),
      plainCheck('rise', 'Rise of the reserves through payments ($ billion)', rise, 'Both accounts, and the errors with their sign.', (o) => (o.capital ?? 0) - (o.current ?? 0) + errors),
      plainCheck('end', 'Reserves at the end of the year ($ billion)', end, 'The change in value counts for the stock, but not for the balance of payments.', (o) => start + (o.rise ?? 0) + price),
    ],
    answer: [
      {
        text: '**(a) and (b) Balance of payments**',
        tables: [{
          head: ['Particulars', '$ billion', '$ billion'],
          rows: [
            [`Goods: ${v.exports} − ${v.imports}`, wide(goods), ''], [`Services: ${v.soft} − ${v.travel}`, wide(services), ''], [`Interest and dividends: ${v.earned} − ${v.interest}`, wide(primary), ''], ['Money sent home by workers', wide(v.home), ''],
            ['**Current account**', '', `**${wide(current)}**`],
            ['Direct investment', wide(v.plants), ''], ['Shares and bonds', wide(v.funds), ''], ['Short deposits', wide(v.short), ''], ['Long loans, net repayment', wide(-v.long), ''],
            ['**Capital and financial account**', '', `**${wide(capital)}**`],
            ['Errors and omissions', '', wide(errors)],
            ['**Balance: rise of the reserves**', '', `**${rise}**`],
          ],
        }],
      },
      { text: `The deficit in goods is ${-goods}, that on current account ${-current}. In the table of the central bank, the rise of the reserves is entered as (${rise}), so that the whole adds up to zero.\n\nReserves at the end: ${start} + ${rise} ${price > 0 ? '+' : '−'} ${Math.abs(price)} = **$ ${end} billion**. The change in value is no payment and stands outside the balance of payments.` },
      { text: `**(c) Cover:** ${end} ÷ (${v.imports} ÷ 12) = **${months} months**` },
      { text: `**(d) The minister’s sentence**\n1. **The country does not earn enough.** Its current account has a deficit of $ ${-current} billion. The reserves grew because $ ${capital} billion of capital came in, which is more than the deficit.\n2. **The kind of capital matters.** ${words}: shares, bonds and short deposits. ${shaky ? 'If trust fades, the reserves must pay for this outflow, just when the currency is under pressure.' : 'The larger part is factories, which stay. Even so, their profits will flow out later and weigh on the current account.'}` },
    ],
    guide: [
      step(1, `Four parts of the current account, deficit of $ ${-current} billion`),
      step(1, 'Money sent home and income placed in the current account, not on the capital side'),
      step(1, `Capital and financial account, net inflow of $ ${capital} billion with the repayment taken off`),
      step(1, `Errors with their sign, rise of the reserves of $ ${rise} billion`),
      step(1, `Closing reserves of $ ${end} billion with the change in value, and ${months} months of cover`),
      step(1, 'Judgement: the reserves come from capital and not from earnings'),
      step(1, 'Judgement: how quickly this capital can leave'),
    ],
    watch: [
      'Interest on a loan and the repayment of the loan stand in different accounts.',
      'A gain or loss in the value of the reserves is no payment. It belongs only to the stock at the end.',
      'Rising reserves do not prove a surplus in trade.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const cell = (k: Key) => Number(s.prompt.tables?.[0]?.rows.find((r) => r[0] === ITEMS[k])?.[1] ?? 'NaN');
  const t = s.prompt.text;
  const n = (re: RegExp) => Number(re.exec(t)?.[1] ?? 'NaN');
  const trade = cell('imports') - cell('exports');
  // All that goes out less all that comes in, then the other side.
  const current = cell('imports') + cell('travel') + cell('interest') - cell('exports') - cell('soft') - cell('earned') - cell('home');
  const capital = cell('plants') + cell('funds') + cell('short') - cell('long');
  const errors = n(/came to (?:minus|plus) \$ (\d+)/) * (/came to minus/.test(t) ? -1 : 1);
  const rise = capital + errors - current;
  const end = n(/were \$ (\d+) billion at the beginning/) + rise + n(/they (?:gained|lost) \$ (\d+)/) * (/they lost/.test(t) ? -1 : 1);
  return s.guide.length === 7 && trade > 0 && current > 0 && agrees(s, { trade, current, capital, rise, end });
}

export const paymentsUnit = unitsFor('R11')(1, 'A balance of payments from a mixed list', 'Current account, capital side, change and stock of the reserves, cover of imports, and a judgement on where the reserves come from', { build: patient(build, 400), verify });
