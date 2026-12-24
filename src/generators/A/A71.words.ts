/** A71 word templates: ways of redemption, who must keep a reserve and make a deposit, entries, own debentures, and cases to judge. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { RULES, twoMarks } from './A71.shared';

const WAY_FACTS: Fact[] = [
  fact('In a redemption by drawings, the debentures to be repaid each year are chosen by lot.', 'In a redemption by drawings, the directors choose the holders who are repaid each year.', 'A lot treats all holders alike.'),
  fact('A company may buy its own debentures in the market and cancel them.', 'A company may buy its own debentures only from their first holders.', 'Once bought and cancelled, they are no longer a debt.'),
  fact('A holder who converts debentures into shares becomes a member of the company.', 'A holder who converts debentures into shares remains a creditor of the company.', 'The debt ends, and shares take its place.'),
  fact('Redemption of debentures out of capital means that no profits are set aside for it.', 'Redemption of debentures out of capital means that the share capital is reduced.', 'The money is paid without a matching transfer to a reserve. Share capital stays as it is.'),
  fact('A redemption at a premium pays the holders more than the face value.', 'A redemption at a premium pays the holders more interest in the last year.', 'The premium is a sum on top of the face value, named in the terms of issue.'),
  fact('A company that buys its debentures below face value makes a profit on their cancellation.', 'A company that buys its debentures below face value makes a loss on their cancellation.', 'A debt ends for less money than was owed.'),
  fact('An ex-interest price leaves out the interest earned since the last interest date.', 'An ex-interest price contains the interest earned since the last interest date.', 'With such a price the buyer pays that interest on top.'),
  fact('A cum-interest price contains the interest earned since the last interest date.', 'A cum-interest price leaves out the interest earned since the last interest date.', 'The cost of the debentures is that price less the interest.'),
];
const ways = factTemplate({ id: 'A71.true-about-ways-of-redemption', conceptId: 'c3', difficulty: 'easy', about: 'the redemption of debentures', facts: WAY_FACTS, hints: ['Redemption ends a debt. In each way, what ends it?'] });

const TERMS = [
  ['Lump sum', 'All debentures are repaid on one day'],
  ['Drawings by lot', 'A part of the debentures is chosen by chance and repaid each year'],
  ['Purchase in the open market', 'The company buys its debentures at the price of the day'],
  ['Conversion', 'Shares or new debentures take the place of the old ones'],
  ['Debenture Redemption Reserve', 'Profits are kept back and cannot be paid as dividend'],
  ['Deposit or investment by 30 April', 'Money is kept ready for debentures that mature soon'],
  ['Own debentures', 'The company holds papers of its own debt as an investment'],
  ['Sinking fund', 'A yearly sum is set aside and invested until the debentures fall due'],
  ['Cum-interest price', 'Interest since the last interest date is contained in it'],
  ['Ex-interest price', 'Interest since the last interest date is paid on top of it'],
] as const;
const terms = matchTemplate({ id: 'A71.match-term-and-meaning', conceptId: 'c3', difficulty: 'easy', intro: 'Match each term of redemption with its meaning.', heads: ['Term', 'Meaning'], pairs: TERMS, hints: ['Keep profits kept back apart from money kept ready.'] });

type Duty = 'both' | 'deposit' | 'none' | 'reserve';
const duties = classifyTemplate<Duty>({
  id: 'A71.which-companies-need-a-reserve-or-a-deposit',
  conceptId: 'c1',
  difficulty: 'medium',
  cats: {
    both: { label: 'A Debenture Redemption Reserve and a deposit or investment', chosen: 'Chose both duties.', means: 'Both are asked of an unlisted company that is neither a bank nor a finance company.' },
    deposit: { label: 'A deposit or investment, but no reserve', chosen: 'Chose the deposit alone.', means: 'This is the position of a listed company, other than a bank, for debentures offered to the public.' },
    none: { label: 'Neither a reserve nor a deposit', chosen: 'Chose no duty at all.', means: 'This holds for banks, for private placements of listed companies, and for private placements of unlisted finance companies.' },
    reserve: { label: 'A Debenture Redemption Reserve, but no deposit', chosen: 'Chose the reserve alone.', means: 'Under the Rules, a company that needs the reserve must make the deposit as well.' },
  },
  ask: 'What do the Rules ask of this company for these debentures?',
  conventions: [RULES],
  hints: ['Three questions: is it a bank or a finance company, is it listed, and were the debentures offered to the public?'],
  items: [
    item('An unlisted company that makes furniture has placed debentures privately with a few investors.', 'both', 'none', 'It is unlisted and no finance company, so a private placement does not free it.'),
    item('An unlisted company that runs hospitals has debentures outstanding. Some mature this year.', 'both', 'reserve', 'It keeps back profits of 10% of the outstanding debentures, and has 15% of those that mature ready in money.'),
    item('An unlisted transport company has issued debentures to its suppliers.', 'both', 'deposit', 'Unlisted companies outside banking and finance have both duties.'),
    item('A listed cement company has offered debentures to the public.', 'deposit', 'both', 'Listed companies need no reserve since August 2019. For a public issue the deposit remains.'),
    item('A listed company that makes medicines offered debentures to the public. A part matures this year.', 'deposit', 'none', 'The reserve is not needed, but money for the debentures that mature must be ready by 30 April.'),
    item('A listed housing finance company has offered debentures to the public.', 'deposit', 'none', 'For a public issue, listed finance companies are treated like other listed companies.'),
    item('A listed steel company has placed debentures privately with two mutual funds.', 'none', 'deposit', 'Since June 2020 the deposit is not asked for private placements of listed companies, and they need no reserve either.'),
    item('A banking company has issued debentures to the public.', 'none', 'deposit', 'Banks are under the Reserve Bank’s own rules, and are free of both duties here.'),
    item('An unlisted non-banking finance company, registered with the Reserve Bank, has placed debentures privately.', 'none', 'both', 'For private placements, the Rules free such finance companies from the reserve, and the deposit does not apply either.'),
  ],
});

type Entry = 'due' | 'paid' | 'free' | 'profit';
const entries = classifyTemplate<Entry>({
  id: 'A71.entry-on-redemption',
  conceptId: 'c3',
  difficulty: 'medium',
  cats: {
    due: { label: 'Dr. Debentures and Premium on Redemption; Cr. Debentureholders', chosen: 'Chose the entry for the sum that falls due.', means: 'This entry turns the debentures into a sum owed to their holders.' },
    paid: { label: 'Dr. Debentureholders; Cr. Bank', chosen: 'Chose the entry for the payment.', means: 'This entry records money that goes to the holders.' },
    free: { label: 'Dr. Debenture Redemption Reserve; Cr. General Reserve', chosen: 'Chose the entry for the release of the reserve.', means: 'This entry sets free the profits that were kept back.' },
    profit: { label: 'Dr. Profit on Cancellation of Debentures; Cr. Capital Reserve', chosen: 'Chose the entry for a gain on cancellation.', means: 'This entry moves the gain on debentures that were bought below face value.' },
  },
  ask: 'Which entry records this?',
  conventions: ['The premium payable on redemption was recorded at the time of issue.', 'A profit on cancellation is taken to Capital Reserve.'],
  hints: ['Does a debt change its name, does money move, or do profits change their place?'],
  items: [
    item('The day of redemption has come, and the face value and the premium are now owed to the holders.', 'due', 'paid', 'The two liabilities are closed, and the holders become creditors for the sum.'),
    item('One fifth of the debentures has been drawn by lot. The holders are to be repaid at a premium.', 'due', 'free', 'Only the debentures drawn are moved, with their part of the premium.'),
    item('Cheques are sent to the holders whose debentures were redeemed.', 'paid', 'due', 'The sum was credited to the holders before. The cheques clear it.'),
    item('The bank pays the holders of the debentures drawn this year.', 'paid', 'due', 'Money leaves the company, and the debt to these holders ends.'),
    item('All debentures have been redeemed, and the profits kept back for them are free again.', 'free', 'profit', 'The purpose of the reserve has been met, so it goes to General Reserve.'),
    item('No debentures are left. The company closes the reserve that it had built out of profits.', 'free', 'paid', 'No money moves. One reserve takes the place of another.'),
    item('Own debentures were bought at ₹ 94 and cancelled. The gain is not to be used for dividends.', 'profit', 'free', 'The gain comes from ending a debt cheaply, and not from trading.'),
    item('Debentures bought in the market below face value have been cancelled, and the gain is moved to its final place.', 'profit', 'due', 'The gain is treated as a capital profit here.'),
  ],
});

const OWN_FACTS: Fact[] = [
  fact('Own debentures held as an investment are recorded at cost without interest.', 'Own debentures held as an investment are recorded at their face value.', 'Interest contained in a price is charged to interest. The rest is the cost of the investment.'),
  fact('Interest on own debentures held as an investment is credited to Interest on Own Debentures.', 'Interest on own debentures held as an investment is paid out in cash like that of other holders.', 'The company would be paying itself, so only an entry is made.'),
  fact('Own debentures that were not cancelled can be sold again.', 'Own debentures that were not cancelled can never be sold again.', 'As long as they exist, another person can become their holder.'),
  fact('Own debentures that have been cancelled no longer carry interest.', 'Own debentures that have been cancelled carry interest until the date in the terms of issue.', 'The debt has ended.'),
  fact('Own debentures held as an investment are still included in the face value of the Debentures Account.', 'Own debentures held as an investment are taken out of the Debentures Account at once.', 'Only cancellation closes that part of the account.'),
  fact('The profit on cancelling own debentures is the face value less their cost without interest.', 'The profit on cancelling own debentures is the face value less all the money paid for them.', 'Interest paid to the seller is a cost of borrowing.'),
];
const own = statementsTemplate({ id: 'A71.statements-on-own-debentures', conceptId: 'c5', difficulty: 'medium', about: 'a company that buys its own debentures', facts: OWN_FACTS, hints: ['As long as they are not cancelled, the debentures exist.'] });

const tf = tfTemplate({ id: 'A71.tf-redemption', conceptId: 'c3', difficulty: 'easy', facts: [...WAY_FACTS, OWN_FACTS[2]!, OWN_FACTS[3]!], hints: ['Ask what ends the debt.'] });

const SCENES: Scene[] = [
  {
    stem: 'An unlisted trading company has a Debenture Redemption Reserve of 10% of its debentures. On 30 April a director says that no deposit is needed, as “the money is already in the reserve”. What is right?',
    correct: 'The deposit is needed too: a reserve is profit kept back, and not money kept ready',
    wrong: [
      err('No deposit is needed, as the reserve covers the debentures that mature', 'Took a reserve for money in the bank.', 'The profits may be tied up in stock or buildings. That is why the Rules ask for money as well.', true),
      err('No deposit is needed, but the reserve must be raised to 15%', 'Mixed the two percentages.', 'The reserve is 10% of the outstanding debentures. The deposit is 15% of those that mature.'),
      err('The deposit is needed, and the reserve may then be paid as dividend', 'Let one duty take the place of the other.', 'Both last until the debentures are redeemed.'),
    ],
    why: 'The reserve limits dividends. The deposit makes sure that money is at hand. One does not replace the other.',
  },
  {
    stem: 'A company bought own debentures of ₹ 1,00,000 at ₹ 97 cum-interest. Interest of ₹ 2,000 had been earned by the seller. The accountant records a profit on cancellation of ₹ 3,000. What is right?',
    correct: 'The profit is ₹ 5,000, as the debentures alone cost ₹ 95,000',
    wrong: [
      err('The profit is ₹ 3,000, as ₹ 97,000 was paid for ₹ 1,00,000', 'Took the interest for a part of the cost.', '₹ 2,000 of the price is interest, which is charged to Debenture Interest.', true),
      err('The profit is ₹ 1,000, as the interest is a further cost of ₹ 2,000', 'Added the interest to the price.', 'A cum-interest price contains it already.'),
      err('There is no profit, as a company cannot gain from its own debt', 'Thought that no gain can arise.', 'A debt of ₹ 1,00,000 ended for ₹ 95,000.'),
    ],
    why: 'The payment of ₹ 97,000 has two parts: ₹ 2,000 of interest and ₹ 95,000 for the debentures.',
  },
  {
    stem: 'A company redeems its last debentures. Its Debenture Redemption Reserve is ₹ 4,00,000. A director wants to pay the holders out of this reserve and to close it against the payment. What is right?',
    correct: 'The payment is debited to the holders, and the reserve goes to General Reserve',
    wrong: [
      err('The payment is debited to the reserve, as it was built for this purpose', 'Charged the repayment of a debt to a reserve.', 'The payment ends a liability. It uses money and not the reserve.', true),
      err('The payment is debited to the holders, and the reserve stays for ever', 'Thought that the reserve can never be released.', 'It served to protect these holders, and they have been paid.'),
      err('The reserve is paid to the holders in addition to their claim', 'Took the reserve for money of the holders.', 'It is profit of the shareholders, kept back for a time.'),
    ],
    why: 'Debt and money fall by the payment. The profits kept back are free again and move to General Reserve.',
  },
  {
    stem: 'Debentures redeemable at ₹ 105 are converted into shares of ₹ 10 issued at ₹ 35. A holder of 100 debentures asks for 1,050 shares, “the sum due divided by the value of a share”. How many are due?',
    correct: '300, because each share is issued at ₹ 35',
    wrong: [
      err('1,050, because each share has a face value of ₹ 10', 'Divided by the face value.', 'Each share settles ₹ 35 of the ₹ 10,500 due.', true),
      err('286, because the face value of ₹ 10,000 is divided by ₹ 35', 'Left out the premium on redemption.', 'The holder is owed ₹ 105 for each debenture.'),
      err('420, because the sum due is divided by the premium of ₹ 25', 'Divided by the premium.', 'A share settles its whole issue price.'),
    ],
    why: '100 × ₹ 105 = ₹ 10,500, and ₹ 10,500 ÷ ₹ 35 = 300.',
  },
  {
    stem: 'A company holds its own debentures as an investment on an interest date. The cashier asks whether to send a cheque for their interest. What is right?',
    correct: 'No cheque: debit Debenture Interest and credit Interest on Own Debentures',
    wrong: [
      err('No cheque and no entry, as own debentures carry no interest', 'Treated them like cancelled debentures.', 'They still exist. Interest is charged on the whole issue, and the part on own debentures is an income.', true),
      err('A cheque, which is paid into another account of the company', 'Sent money in a circle.', 'The company owes this interest to itself, so an entry is enough.'),
      err('No cheque, but the interest is added to the cost of the investment', 'Raised the cost by an income.', 'The interest is income of the period and does not change the cost.'),
    ],
    why: 'The charge covers all debentures. The part that belongs to the company itself comes back as income.',
  },
  {
    stem: 'A sinking fund and its investments both stand at ₹ 6,00,000 when debentures of ₹ 6,00,000 fall due. The investments bring ₹ 5,70,000. What does this mean?',
    correct: 'The fund bears a loss of ₹ 30,000, and money of that amount must come from elsewhere',
    wrong: [
      err('The holders receive ₹ 30,000 less, as the fund was built for them', 'Shifted the loss to the holders.', 'They are creditors for the full sum, whatever the investments bring.', true),
      err('The loss is added to the debentures and repaid in the next year', 'Turned a loss into a debt.', 'The debentures fall due now, for the sum in the terms of issue.'),
      err('Nothing changes, as the fund still stands at ₹ 6,00,000', 'Left the loss out of the books.', 'The loss on the investments is charged to the fund.'),
    ],
    why: 'The risk of the investments is the company’s own. The loss lowers the fund, and the bank balance has to cover the gap.',
  },
  {
    stem: 'A listed company made a public issue of debentures. It has read that listed companies need no Debenture Redemption Reserve, and plans to do nothing before the debentures mature next March. What is right?',
    correct: 'It needs no reserve, but it must deposit or invest at least 15% of them by 30 April',
    wrong: [
      err('It may do nothing, as listed companies are free of both duties', 'Extended the relief for the reserve to the deposit.', 'The relief from the deposit covers only private placements of listed companies.', true),
      err('It needs a reserve of 10%, as the debentures were offered to the public', 'Used the rule for unlisted companies.', 'Listed companies need no reserve, whether the issue was public or private.'),
      err('It must deposit 15% of all its debentures, also of those that mature later', 'Took the wrong base.', 'Only the debentures that mature in the year up to the next 31 March count.'),
    ],
    why: 'For a public issue of a listed company the Rules drop the reserve and keep the deposit or investment.',
  },
  {
    stem: 'A company can buy its 10% Debentures at ₹ 92 or wait two years and redeem them at par. It has idle money that earns 6%. Leaving tax aside, what speaks for the purchase?',
    correct: 'It saves interest of 10% and ends the debt for ₹ 8 less on each ₹ 100',
    wrong: [
      err('It saves only the ₹ 8 on each ₹ 100, as interest runs until the terms end', 'Let cancelled debentures go on earning interest.', 'Interest ends with the debt. That is a second gain.', true),
      err('It saves nothing, as the ₹ 8 must be paid to the holders at the end', 'Thought that a sale in the market leaves a claim behind.', 'The seller has given up the debenture for its price.'),
      err('It loses, as the 6% earned on idle money is given up', 'Looked at one side only.', 'It gives up 6% and saves more than 10% on the money used.'),
    ],
    why: 'The debt that ends cost 10% a year on its face value, more than the idle money earns, and it is settled below face value.',
  },
];
const scenes = sceneTemplate({ id: 'A71.judge-the-case', conceptId: 'c3', difficulty: 'complex', scenes: SCENES, conventions: [RULES], hints: ['Keep three things apart: the debt, the money and the profits kept back.'] });

export const wordTemplates: Template[] = [ways, terms, duties, entries, own, scenes].map(twoMarks);
export const tfTemplates: Template[] = [twoMarks(tf)];
