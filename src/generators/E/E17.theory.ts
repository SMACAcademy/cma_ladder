/**
 * E17 word templates drawn from banks of items: the functions and qualities of money (c1) and Keynes's three motives (c5). A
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
  {
    marker: 'sells a table for cash',
    stems: [`A carpenter sells a table for cash and buys groceries with it the same evening, with no need to find a grocer who wants a table. ${FUNCTION_STEM}`],
    correct: MEDIUM,
    wrong: functionSlips(MEDIUM, STORE),
    hint: 'What saves the carpenter from having to find that grocer?',
    working: 'Money stands between the two deals, so neither side has to want what the other has.',
    explanation: 'As a medium of exchange, money splits one swap into a sale and a purchase.',
  },
  {
    marker: 'adds up land, machines and stocks',
    stems: [`A firm adds up land, machines and stocks in rupees to get one total. ${FUNCTION_STEM}`],
    correct: UNIT,
    wrong: functionSlips(UNIT, STORE),
    hint: 'Could acres, machines and bags be added together without money?',
    working: 'Each item is turned into rupees, and only then can they be added.',
    explanation: 'Money gives a common unit for things of different kinds, so it is the measure of value here.',
  },
  {
    marker: 'two packs of tea',
    stems: [`A shopper sees ₹ 45 and ₹ 52 marked on two packs of tea and works out which is dearer, without buying either. ${FUNCTION_STEM}`],
    correct: UNIT,
    wrong: functionSlips(UNIT, MEDIUM),
    hint: 'Has any money changed hands?',
    working: 'Nothing is bought. The rupee figures only let the two be compared.',
    explanation: 'Comparing prices uses money as the measure of value.',
  },
  {
    marker: 'keeps part of the season’s earnings',
    stems: [`A fishing family keeps part of the season’s earnings in cash for the months when boats cannot go out. ${FUNCTION_STEM}`],
    correct: STORE,
    wrong: functionSlips(STORE, DEFERRED),
    hint: 'Has the family promised to pay anyone?',
    working: 'Purchasing power is carried from one season to the next.',
    explanation: 'Money kept for later use is a store of value. No payment to anyone has been fixed.',
  },
  {
    marker: 'issues bonds',
    stems: [`A company issues bonds that promise ₹ 1,000 each to their holders after seven years. ${FUNCTION_STEM}`],
    correct: DEFERRED,
    wrong: functionSlips(DEFERRED, STORE),
    hint: 'What has the company fixed today, and when will it pay?',
    working: 'The sum to be paid after seven years is fixed now in money.',
    explanation: 'A debt stated in money uses it as the standard of deferred payment.',
  },
  {
    marker: 'twelve monthly instalments',
    stems: [`A buyer takes a refrigerator home today and agrees to pay for it in twelve monthly instalments. ${FUNCTION_STEM}`],
    correct: DEFERRED,
    wrong: functionSlips(DEFERRED, MEDIUM),
    hint: 'Is the price being paid now or later?',
    working: 'The agreement fixes sums of money to be paid in the months ahead.',
    explanation: 'Buying on credit rests on money as the standard of deferred payment.',
  },
];

export const moneyFunctionTemplate = bankTemplate('money-function', 'c1', 'easy', FUNCTIONS, 3);

// ---------------------------------------------------------------- c1: qualities of good money

const ACCEPTED = 'General acceptability';
const DURABLE = 'Durability';
const PORTABLE = 'Portability';
const DIVISIBLE = 'Divisibility';
const UNIFORM = 'Uniformity';
const FORGERY = 'Difficulty of forging';
const SCARCE = 'Limited supply';

const QUALITY_NOTES: Record<string, [string, string]> = {
  [ACCEPTED]: ['Chose general acceptability.', 'General acceptability means that everyone will take it in payment.'],
  [DURABLE]: ['Chose durability.', 'Durability means that it lasts through long use.'],
  [PORTABLE]: ['Chose portability.', 'Portability means that it is easy to carry.'],
  [DIVISIBLE]: ['Chose divisibility.', 'Divisibility means that it splits into small parts without losing value.'],
  [UNIFORM]: ['Chose uniformity.', 'Uniformity means that every unit of one value is the same as the next.'],
  [FORGERY]: ['Chose difficulty of forging.', 'Difficulty of forging means that people cannot easily make false money.'],
  [SCARCE]: ['Chose limited supply.', 'Limited supply means that there is not so much of it that it loses its value.'],
};

function qualitySlips(key: string, others: [string, string]): Wrong[] {
  return [key, ...others].map((x) => {
    const [mistake, why] = QUALITY_NOTES[x] as [string, string];
    return w(x, mistake, why, x === key ? true : undefined);
  });
}

const QUALITY_STEM = 'Which quality of good money does this show best?';
const QUALITY_LACKING = 'Which quality of good money was lacking most?';

const QUALITIES: BankItem[] = [
  {
    marker: 'exactly ₹ 7 for a pencil',
    stems: [`Small coins let a buyer pay exactly ₹ 7 for a pencil. ${QUALITY_STEM}`],
    correct: DIVISIBLE,
    wrong: qualitySlips(PORTABLE, [UNIFORM, DURABLE]),
    hint: 'What would happen if ₹ 500 were the smallest unit?',
    working: 'Money comes in small parts, so a small sum can be paid exactly.',
    explanation: `${QUALITY_NOTES[DIVISIBLE]?.[1] ?? ''} That is what this case shows.`,
  },
  {
    marker: 'change a ₹ 500 note into smaller notes',
    stems: [`A shopper can change a ₹ 500 note into smaller notes that are worth ₹ 500 in all. ${QUALITY_STEM}`],
    correct: DIVISIBLE,
    wrong: qualitySlips(UNIFORM, [DURABLE, SCARCE]),
    hint: 'Is any value lost when the note is changed?',
    working: 'The sum is split into parts and none of its value is lost.',
    explanation: `${QUALITY_NOTES[DIVISIBLE]?.[1] ?? ''} That is what this case shows.`,
  },
  {
    marker: 'after thirty years of handling',
    stems: [`A coin can still be spent after thirty years of handling. ${QUALITY_STEM}`],
    correct: DURABLE,
    wrong: qualitySlips(UNIFORM, [PORTABLE, DIVISIBLE]),
    hint: 'Think of what handling does to an egg or a flower.',
    working: 'The coin does not wear out or spoil quickly.',
    explanation: `${QUALITY_NOTES[DURABLE]?.[1] ?? ''} That is what this case shows.`,
  },
  {
    marker: 'banknotes on strong paper that does not tear',
    stems: [`A country prints its banknotes on strong paper that does not tear or rot easily. ${QUALITY_STEM}`],
    correct: DURABLE,
    wrong: qualitySlips(FORGERY, [PORTABLE, DIVISIBLE]),
    hint: 'Is the paper chosen to stop copying or to make the note last?',
    working: 'Strong paper gives a note a longer life.',
    explanation: `${QUALITY_NOTES[DURABLE]?.[1] ?? ''} That is what this case shows.`,
  },
  {
    marker: 'any one ₹ 100 note as readily as another',
    stems: [`A shopkeeper takes any one ₹ 100 note as readily as another, since all of them are alike. ${QUALITY_STEM}`],
    correct: UNIFORM,
    wrong: qualitySlips(DIVISIBLE, [DURABLE, SCARCE]),
    hint: 'What do all the notes of one value have in common?',
    working: 'Each unit of the same value is the same as every other.',
    explanation: `${QUALITY_NOTES[UNIFORM]?.[1] ?? ''} That is what this case shows.`,
  },
  {
    marker: 'Cattle made poor money, as one cow',
    stems: [`Cattle made poor money, as one cow could be healthy and the next one sick. ${QUALITY_LACKING}`],
    correct: UNIFORM,
    wrong: qualitySlips(DURABLE, [PORTABLE, FORGERY]),
    hint: 'Were any two cows worth quite the same?',
    working: 'The units were not alike, so “one cow” had no fixed worth.',
    explanation: `${QUALITY_NOTES[UNIFORM]?.[1] ?? ''} That is what was missing here.`,
  },
  {
    marker: 'hidden thread and a watermark',
    stems: [`A banknote has a hidden thread and a watermark so that nobody else can make one like it. ${QUALITY_STEM}`],
    correct: FORGERY,
    wrong: qualitySlips(DURABLE, [UNIFORM, PORTABLE]),
    hint: 'Against whom do these marks protect the note?',
    working: 'The marks make a false note easy to spot.',
    explanation: `${QUALITY_NOTES[FORGERY]?.[1] ?? ''} That is what this case shows.`,
  },
  {
    marker: 'a month’s spending in a small purse',
    stems: [`A traveller carries a month’s spending in a small purse. ${QUALITY_STEM}`],
    correct: PORTABLE,
    wrong: qualitySlips(DIVISIBLE, [DURABLE, SCARCE]),
    hint: 'Could the same worth of wheat be carried like this?',
    working: 'A large value takes up little space and weight.',
    explanation: `${QUALITY_NOTES[PORTABLE]?.[1] ?? ''} That is what this case shows.`,
  },
  {
    marker: 'stone discs too heavy to move',
    stems: [`On one island the money was stone discs too heavy to move. ${QUALITY_LACKING}`],
    correct: PORTABLE,
    wrong: qualitySlips(DIVISIBLE, [FORGERY, DURABLE]),
    hint: 'What could the owner of such a disc not do with it?',
    working: 'Money that cannot be moved is hard to pay with at another place.',
    explanation: `${QUALITY_NOTES[PORTABLE]?.[1] ?? ''} That is what was missing here.`,
  },
  {
    marker: 'will take rupees from a stranger',
    stems: [`A seller will take rupees from a stranger, knowing that every other shop will take them too. ${QUALITY_STEM}`],
    correct: ACCEPTED,
    wrong: qualitySlips(UNIFORM, [PORTABLE, DURABLE]),
    hint: 'Why does the seller not worry about using the rupees later?',
    working: 'Everybody takes the money, so the seller can be sure of spending it.',
    explanation: `${QUALITY_NOTES[ACCEPTED]?.[1] ?? ''} That is what this case shows.`,
  },
  {
    marker: 'common sea shells picked up on any beach',
    stems: [`A tribe tried to use common sea shells picked up on any beach, but soon nobody would give goods for them. ${QUALITY_LACKING}`],
    correct: SCARCE,
    wrong: qualitySlips(DURABLE, [DIVISIBLE, PORTABLE]),
    hint: 'Why did people stop wanting the shells?',
    working: 'Anyone could have as many shells as they liked, so the shells lost their value.',
    explanation: `${QUALITY_NOTES[SCARCE]?.[1] ?? ''} That is what was missing here.`,
  },
  {
    marker: 'takes care that notes do not become too plentiful',
    stems: [`A central bank takes care that notes do not become too plentiful, so that they keep their value. ${QUALITY_STEM}`],
    correct: SCARCE,
    wrong: qualitySlips(FORGERY, [PORTABLE, DURABLE]),
    hint: 'What would happen to the value of money if there were no limit to it?',
    working: 'A limit on the quantity protects what each note can buy.',
    explanation: `${QUALITY_NOTES[SCARCE]?.[1] ?? ''} That is what this case shows.`,
  },
];

export const qualityTemplate = bankTemplate('quality-of-money', 'c1', 'easy', QUALITIES);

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
    marker: 'bus fares and lunches',
    stems: [`A student holds cash for the bus fares and lunches of the coming week. ${MOTIVE_STEM}`],
    correct: TRANSACTIONS,
    wrong: motiveSlips(TRANSACTIONS, PRECAUTIONARY),
    hint: 'Does the student know that this money will be spent?',
    working: 'The spending is planned and will take place within the week.',
    explanation: 'Money for planned everyday spending is held under the transactions motive.',
  },
  {
    marker: 'wages due every Saturday',
    stems: [`A factory holds money ready for the wages due every Saturday. ${MOTIVE_STEM}`],
    correct: TRANSACTIONS,
    wrong: motiveSlips(TRANSACTIONS, PRECAUTIONARY),
    hint: 'Is this payment a surprise?',
    working: 'Wages are a regular payment, and the money waits for the day.',
    explanation: 'Business payments known in advance come under the transactions motive.',
  },
  {
    marker: 'carries extra cash on long trips',
    stems: [`A truck driver carries extra cash on long trips in case of trouble on the road. ${MOTIVE_STEM}`],
    correct: PRECAUTIONARY,
    wrong: motiveSlips(PRECAUTIONARY, TRANSACTIONS),
    hint: 'Does the driver know that the cash will be needed?',
    working: 'The cash is for trouble that may or may not come.',
    explanation: 'Money held against the unexpected comes under the precautionary motive.',
  },
  {
    marker: 'in case the rains fail',
    stems: [`A farmer holds back some cash in case the rains fail. ${MOTIVE_STEM}`],
    correct: PRECAUTIONARY,
    wrong: motiveSlips(PRECAUTIONARY, SPECULATIVE),
    hint: 'Is the farmer hoping to gain from a change in the market, or guarding against a loss?',
    working: 'The cash is a safeguard against a bad season.',
    explanation: 'Uncertainty alone does not make a motive speculative. This cash meets an unforeseen need, so the motive is precautionary.',
  },
  {
    marker: 'expects the rate of interest to rise soon',
    stems: [`A trust keeps its funds in cash and not in bonds, as it expects the rate of interest to rise soon. ${MOTIVE_STEM}`],
    correct: SPECULATIVE,
    wrong: motiveSlips(SPECULATIVE, PRECAUTIONARY),
    hint: 'What happens to bond prices when the rate of interest rises?',
    working: 'A higher rate means cheaper bonds, so it pays to wait in cash.',
    explanation: 'Holding cash to gain from a change in the rate of interest is the speculative motive.',
  },
  {
    marker: 'sells all of them and holds money',
    stems: [`A dealer in bonds feels sure that their prices are about to drop, sells all of them and holds money. ${MOTIVE_STEM}`],
    correct: SPECULATIVE,
    wrong: motiveSlips(SPECULATIVE, TRANSACTIONS),
    hint: 'Why does the dealer prefer money to bonds today?',
    working: 'The dealer avoids a loss on bonds and can buy them back at a lower price.',
    explanation: 'Moving from bonds to money because of expected bond prices is the speculative motive.',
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

export const keynesMotiveTemplate = bankTemplate('keynes-motive', 'c5', 'easy', MOTIVES, 2);
