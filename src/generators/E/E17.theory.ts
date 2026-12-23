/**
 * E17 word templates drawn from banks of items: the functions of money (c1) and Keynes's three motives (c5). A
 * wrong option is a named slip, and no wrong option states a true answer to its stem.
 */
import { bankTemplate, type BankItem, type Wrong } from './E17.shared';

const w = (text: string, mistake: string, why: string, key?: true): Wrong => (key ? { text, mistake, why, key } : { text, mistake, why });

// ---------------------------------------------------------------- c1: functions of money

const MEDIUM = 'Medium of exchange';
const UNIT = 'Measure of value';
const STORE = 'Store of value';
const DEFERRED = 'Standard of deferred payment';

/** The three functions other than `correct`, with the named one as the key mistake. */
function functionSlips(correct: string, key: string): Wrong[] {
  const notes: Record<string, [string, string]> = {
    [MEDIUM]: ['Took it for the medium of exchange.', 'The medium of exchange is money passing from hand to hand to settle a purchase now.'],
    [UNIT]: ['Took it for the measure of value.', 'The measure of value is money used as the common unit in which prices are stated.'],
    [STORE]: ['Took it for the store of value.', 'A store of value carries purchasing power forward to spend later.'],
    [DEFERRED]: ['Took it for the standard of deferred payment.', 'That function is money used to fix a sum to be paid at a future date.'],
  };
  return [MEDIUM, UNIT, STORE, DEFERRED]
    .filter((f) => f !== correct)
    .map((f) => {
      const [mistake, why] = notes[f] as [string, string];
      return w(f, mistake, why, f === key ? true : undefined);
    });
}

const FUNCTION_STEM = 'Which function of money does this show?';

const FUNCTIONS: BankItem[] = [
  {
    marker: 'pays a plumber ₹ 800 in cash',
    stems: [`A tenant pays a plumber ₹ 800 in cash for a repair. ${FUNCTION_STEM}`],
    correct: MEDIUM,
    wrong: functionSlips(MEDIUM, STORE),
    hint: 'Is money being used right now to settle a purchase?',
    working: 'Money passes from buyer to seller and settles the deal at once, so no direct swap of goods is needed.',
    explanation: 'Money used to settle a purchase is the medium of exchange: it removes the need to find someone who wants exactly what you have.',
  },
  {
    marker: 'price list shows rice, soap and oil',
    stems: [`A grocer’s price list shows rice, soap and oil all in rupees, so they can be compared at a glance. ${FUNCTION_STEM}`],
    correct: UNIT,
    wrong: functionSlips(UNIT, MEDIUM),
    hint: 'Nothing is being bought yet. What is money doing on the list?',
    working: 'The list only measures the worth of goods in one common unit.',
    explanation: 'Stating every price in one unit uses money as the measure of value.',
  },
  {
    marker: 'sets aside ₹ 2,000 of cash each month',
    stems: [`A teacher sets aside ₹ 2,000 of cash each month to spend on a family trip next year. ${FUNCTION_STEM}`],
    correct: STORE,
    wrong: functionSlips(STORE, DEFERRED),
    hint: 'Is purchasing power being carried from now to later?',
    working: 'The cash holds purchasing power until the time it is spent.',
    explanation: 'Keeping money to spend later uses it as a store of value.',
  },
  {
    marker: 'sells wheat at harvest and spends the proceeds',
    stems: [`A farmer sells wheat at harvest and spends the proceeds little by little over the next ten months. Between the sale and the spending, which function of money is at work?`],
    correct: STORE,
    wrong: functionSlips(STORE, MEDIUM),
    hint: 'Look at the months between the sale and the spending.',
    working: 'In those months the money only holds purchasing power, as a temporary abode for it.',
    explanation: 'Money splits a sale from a later purchase in time; in between it is a store of value.',
  },
  {
    marker: 'agrees to repay a loan of ₹ 50,000',
    stems: [`A shop owner agrees to repay a loan of ₹ 50,000 in rupees after two years. ${FUNCTION_STEM}`],
    correct: DEFERRED,
    wrong: functionSlips(DEFERRED, STORE),
    hint: 'A sum is being fixed now for payment at a future date.',
    working: 'The agreement fixes a future payment in money.',
    explanation: 'Fixing future payments in money uses it as a standard of deferred payment.',
  },
  {
    marker: 'lease fixes the rent at ₹ 12,000 a month',
    stems: [`A three-year lease fixes the rent at ₹ 12,000 a month for all the months to come. ${FUNCTION_STEM}`],
    correct: DEFERRED,
    wrong: functionSlips(DEFERRED, UNIT),
    hint: 'When will these sums be paid?',
    working: 'The lease settles today what will be paid at future dates.',
    explanation: 'A contract for future payments stated in money relies on money as a standard of deferred payment.',
  },
];

export const moneyFunctionTemplate = bankTemplate('money-function', 'c1', 'easy', FUNCTIONS, 2);

// ---------------------------------------------------------------- c5: Keynes's motives

const TRANSACTIONS = 'Transactions motive';
const PRECAUTIONARY = 'Precautionary motive';
const SPECULATIVE = 'Speculative motive';
const SAVINGS = 'Savings motive';

function motiveSlips(correct: string, key: string): Wrong[] {
  const notes: Record<string, [string, string]> = {
    [TRANSACTIONS]: ['Took it for the transactions motive.', 'The transactions motive covers planned spending in the gap between receipts and payments.'],
    [PRECAUTIONARY]: ['Took it for the precautionary motive.', 'The precautionary motive covers expenses nobody can foresee.'],
    [SPECULATIVE]: ['Took it for the speculative motive.', 'The speculative motive is about gaining from future changes in interest rates and bond prices.'],
    [SAVINGS]: ['Named a motive Keynes does not list.', 'Keynes gives three motives: transactions, precautionary and speculative.'],
  };
  return [TRANSACTIONS, PRECAUTIONARY, SPECULATIVE, SAVINGS]
    .filter((m) => m !== correct)
    .map((m) => {
      const [mistake, why] = notes[m] as [string, string];
      return w(m, mistake, why, m === key ? true : undefined);
    });
}

const MOTIVE_STEM = 'Under Keynes’s theory, which motive is this?';

const MOTIVES: BankItem[] = [
  {
    marker: 'is paid on the first of the month',
    stems: [`An office worker is paid on the first of the month and keeps cash for rent, food and bus fares until the next payday. ${MOTIVE_STEM}`],
    correct: TRANSACTIONS,
    wrong: motiveSlips(TRANSACTIONS, PRECAUTIONARY),
    hint: 'Are these expenses planned?',
    working: 'Receipts and spending do not fall on the same days, and this cash bridges the gap.',
    explanation: 'This is the income side of the transactions motive: bridging the gap between receipt of income and planned spending.',
  },
  {
    marker: 'keeps cash to pay suppliers before customers settle',
    stems: [`A wholesaler keeps cash to pay suppliers before customers settle their bills. ${MOTIVE_STEM}`],
    correct: TRANSACTIONS,
    wrong: motiveSlips(TRANSACTIONS, SPECULATIVE),
    hint: 'This is a regular gap in the course of business.',
    working: 'The firm’s receipts and payments are not synchronised, and the cash bridges the gap.',
    explanation: 'This is the business side of the transactions motive.',
  },
  {
    marker: 'keeps ₹ 20,000 aside in case of a sudden hospital bill',
    stems: [`A retired couple keeps ₹ 20,000 aside in case of a sudden hospital bill. ${MOTIVE_STEM}`],
    correct: PRECAUTIONARY,
    wrong: motiveSlips(PRECAUTIONARY, TRANSACTIONS),
    hint: 'Is this expense known in advance?',
    working: 'The money is held against an unforeseen need.',
    explanation: 'Cash kept for unforeseen and unpredictable needs is held under the precautionary motive.',
  },
  {
    marker: 'keeps spare cash in case a machine breaks down',
    stems: [`A workshop keeps spare cash in case a machine breaks down without warning. ${MOTIVE_STEM}`],
    correct: PRECAUTIONARY,
    wrong: motiveSlips(PRECAUTIONARY, TRANSACTIONS),
    hint: 'Firms too can face the unexpected.',
    working: 'The money is held for an unanticipated expense.',
    explanation: 'Businesses as well as individuals hold precautionary balances.',
  },
  {
    marker: 'holds cash now, expecting bond prices to fall',
    stems: [`An investor holds cash now, expecting bond prices to fall so that bonds can be bought cheaper later. ${MOTIVE_STEM}`],
    correct: SPECULATIVE,
    wrong: motiveSlips(SPECULATIVE, PRECAUTIONARY),
    hint: 'The cash is waiting for a change in the market.',
    working: 'The money is held to gain from a future change in bond prices.',
    explanation: 'Holding cash to exploit expected changes in interest rates and bond prices is the speculative motive.',
  },
  {
    marker: 'precautionary balances respond',
    stems: ['In Keynes’s view, how do precautionary balances respond to income and to the rate of interest?'],
    correct: 'They move with income and barely respond to the rate of interest',
    wrong: [
      w('They barely respond to income and move strongly with the rate of interest', 'Treated them as speculative balances.', 'The rate of interest is what drives speculative balances.', true),
      w('They respond strongly to both', 'Added a link to the rate of interest.', 'Like transactions balances, they are not very sensitive to the rate.'),
      w('They respond to neither', 'Treated them as a fixed sum.', 'The amount set aside depends on the size of income.'),
    ],
    hint: 'Keynes treats them much like transactions balances.',
    working: 'Precautionary balances, like transactions balances, depend on income and are little affected by interest.',
    explanation: 'A larger income means more set aside for the unforeseen, while the rate of interest makes little difference.',
  },
];

export const keynesMotiveTemplate = bankTemplate('keynes-motive', 'c5', 'easy', MOTIVES);
