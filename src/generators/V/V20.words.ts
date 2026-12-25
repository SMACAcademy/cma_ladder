/** V20 word templates: whose cash flow and which rate, terms, multiples and what drives them, which method fits, comparable firms, and reports with a fault. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Category, type Fact, type Item, type Scene } from './V20.shared';

type Step = 'add' | 'less' | 'none' | 'equity';
const STEPS: Record<Step, Category> = {
  add: { label: 'It is added, for the firm and for equity', means: 'This fits items that lowered the profit without a payment, or that set cash free.' },
  less: { label: 'It is taken off, for the firm and for equity', means: 'This fits cash that goes into the business, whoever pays for it.' },
  equity: { label: 'It changes only the flow to equity', means: 'This fits payments between the company and its lenders.' },
  none: { label: 'It changes neither of the two flows', means: 'This fits payments to shareholders themselves, and entries that move no cash and no tax.' },
};
const ITEMS: Item<Step>[] = [
  item('Depreciation of the year on machines', 'add', 'none', 'It lowered the profit, but no cash went out.'),
  item('A fall in stocks, as the store is run better', 'add', 'less', 'Less cash is tied up.'),
  item('Suppliers now wait 45 days for their money, after 30 days before', 'add', 'less', 'Cash stays in the company for longer.'),
  item('A write-off of software, which counts for tax', 'add', 'none', 'The profit after tax has already gained from the tax saved. The write-off itself moved no cash.'),
  item('A new warehouse, paid in cash', 'less', 'equity', 'It is an investment in the business.'),
  item('Debtors that grow with sales', 'less', 'none', 'Sales have been booked, but the cash has not come in yet.'),
  item('New machines that replace old ones', 'less', 'none', 'Without them, the business could not go on.'),
  item('Larger stocks before a festival that last beyond the end of the year', 'less', 'none', 'They tie up cash.'),
  item('Interest paid to the bank', 'equity', 'less', 'It is a payment to a lender, who shares in the flow to the firm.'),
  item('A new loan of ₹ 80 crore from the bank', 'equity', 'add', 'It brings cash that shareholders need not provide.'),
  item('Repayment of debentures', 'equity', 'less', 'It takes cash that shareholders would have had.'),
  item('A dividend paid to shareholders', 'none', 'less', 'It is a use of the flow to equity, and not a part of its calculation.'),
  item('A buy-back of the company’s own shares', 'none', 'less', 'Shareholders receive the cash. It is a use of their flow.'),
  item('A bonus issue out of reserves', 'none', 'add', 'It moves figures within the books, and no cash.'),
  item('A split of each share into five', 'none', 'equity', 'Only the number of shares changes.'),
];

const TERMS: [string, string][] = [
  ['Free cash flow to the firm', 'Cash left for lenders and shareholders after investment'],
  ['Free cash flow to equity', 'Cash left for shareholders after investment, interest and loans'],
  ['Terminal value', 'Value of all flows after the years that are forecast one by one'],
  ['Value of the firm', 'Market value of shares and loans, less spare cash'],
  ['Price-earnings ratio', 'Price divided by earnings per share'],
  ['PEG ratio', 'Price-earnings ratio divided by the growth in per cent'],
  ['Price to book value', 'Price divided by net assets for each share'],
  ['Price to sales', 'Price divided by sales for each share'],
  ['Yield value of a share', 'Earnings for each share divided by the normal rate'],
  ['Net asset value of a share', 'Assets less debts and preference capital, for each equity share'],
  ['Comparable firms', 'Companies of like trade, growth and risk'],
  ['Price without the right', 'Theoretical price once the new shares have been issued'],
  ['Value of a right', 'Fall of an old share’s price when the right leaves it'],
];

const DRIVERS: Fact[] = [
  fact('Other things equal, a higher required return lowers the price-earnings ratio.', 'Other things equal, a higher required return raises the price-earnings ratio.', 'The same dividends are worth less.'),
  fact('A firm that loses money this year has no price-earnings ratio that means anything.', 'A firm that loses money this year has a price-earnings ratio below nil, which shows that it is cheap.', 'A price for a loss cannot be compared with a price for a profit.'),
  fact('Two firms can have the same price-earnings ratio for different reasons.', 'Two firms with the same price-earnings ratio have the same growth and risk.', 'High growth with high risk can give the same ratio as low growth with low risk.'),
  fact('A ratio of price to book value above 1 fits a firm that earns more on equity than holders require.', 'A ratio of price to book value above 1 fits a firm that earns less on equity than holders require.', 'Each rupee in the books then brings more than its cost.'),
  fact('The ratio of price to sales can be worked out for a firm that makes a loss.', 'The ratio of price to sales cannot be worked out for a firm that makes a loss.', 'Sales are there even without a profit.'),
  fact('A firm with a high margin deserves a higher ratio of price to sales than one with a low margin.', 'Two firms with the same sales deserve the same ratio of price to sales.', 'Holders live on profit and not on sales.'),
  fact('The value of the firm divided by EBITDA is less touched by debt than the price-earnings ratio.', 'The price-earnings ratio is less touched by debt than the value of the firm divided by EBITDA.', 'EBITDA is earned before interest, and the value of the firm includes the loans.'),
  fact('EBITDA leaves out the cost of replacing machines.', 'EBITDA shows the cash that is left after machines have been replaced.', 'For firms with heavy plant, a value based on EBITDA alone looks too good.'),
  fact('A ratio on expected earnings is lower than one on past earnings, if profit is growing.', 'A ratio on expected earnings is higher than one on past earnings, if profit is growing.', 'The same price is divided by a larger figure.'),
  fact('A company that sells more on credit can show a higher profit and a lower free cash flow.', 'A company that sells more on credit shows a higher profit and a higher free cash flow.', 'Debtors tie up cash until they pay.'),
  fact('Book value says little about a firm whose worth lies in its people and its brand.', 'Book value shows the full worth of a firm’s people and brand.', 'Most of what they are worth is not in the books.'),
  fact('A low PEG ratio does not prove that a share is priced below its value.', 'The share with the lowest PEG ratio is the one priced lowest against its value.', 'A low one is often read as a sign of a low price. But the ratio leaves out risk, payout and the length of growth.'),
];

const FLOWS: Fact[] = [
  fact('The free cash flow to the firm is discounted at the average cost of capital.', 'The free cash flow to the firm is discounted at the cost of equity.', 'It serves lenders and shareholders, so the rate has to cover both.'),
  fact('The free cash flow to equity is discounted at the cost of equity.', 'The free cash flow to equity is discounted at the average cost of capital.', 'It serves shareholders alone.'),
  fact('Interest is not taken off in the free cash flow to the firm.', 'Interest is taken off in the free cash flow to the firm.', 'Lenders have a share in this flow.'),
  fact('A growing company can have a high profit and a free cash flow below nil.', 'A company with a profit always has a free cash flow above nil.', 'New plant and working capital can cost more than the profit brings.'),
  fact('After the last year of the forecast, growth has to be modest, and investment has to go on.', 'After the last year of the forecast, growth goes on without any new investment.', 'Growth without new capital would be a gift.'),
  fact('The tax saved by interest is counted in the average cost of capital.', 'The tax saved by interest is added to the free cash flow to the firm.', 'Counting it in both places would count it twice.'),
  fact('Free cash flow to equity can be higher than the dividend.', 'Free cash flow to equity is always equal to the dividend.', 'A company may keep cash that it does not need.'),
  fact('Spare cash is added to the value of the business to find the value of the equity.', 'Spare cash is taken off the value of the business to find the value of the equity.', 'It belongs to the shareholders and is not in the flows of the business.'),
  fact('The terminal value is a value at the end of the last year of the forecast.', 'The terminal value is a value of today.', 'It still has to be brought back.'),
  fact('New loans raise the free cash flow to equity in the year in which they are taken.', 'New loans leave the free cash flow to equity as it is in the year in which they are taken.', 'They bring cash. Later interest and repayment lower the flow.'),
  fact('A valuation of the whole firm suits a company whose debt will change a lot.', 'A valuation of the equity alone suits best if the debt of a company will change a lot.', 'The flow to the firm does not depend on loans taken and repaid.'),
  fact('Depreciation is added back because no cash was paid for it in the year.', 'Depreciation is added back because it brings cash from outside.', 'It is an entry. Its only effect on cash is the lower tax.'),
];

type Way = 'flow' | 'earnings' | 'book' | 'sales' | 'firm';
const WAYS: Record<Way, Category> = {
  flow: { label: 'Free cash flow of each year, discounted', means: 'It fits a firm with a plan for some years that differ much from one another.' },
  earnings: { label: 'Price to earnings of like firms', means: 'It fits a steady firm with a normal profit and like debt as its rivals.' },
  book: { label: 'Price to book value of like firms', means: 'It fits firms whose assets stand in the books near their market value, such as lenders.' },
  sales: { label: 'Price to sales of like firms', means: 'It fits a young or troubled firm that has sales but no normal profit yet.' },
  firm: { label: 'Value of the firm to EBITDA of like firms', means: 'It fits firms of the same trade that differ much in debt, tax or depreciation.' },
};
const FIRMS: Item<Way>[] = [
  item('A bank holds loans and bonds that stand in the books near their market value. Several like banks are listed.', 'book', 'sales', 'For lenders, net assets are the raw material of the business.'),
  item('A housing finance company has no figure that could be called EBITDA, as interest is its main cost. Rivals are listed.', 'book', 'firm', 'For a lender, interest is a cost of the trade itself.'),
  item('An investment company owns only listed shares and shows them at market price.', 'book', 'earnings', 'Its net assets are close to what they would bring.'),
  item('A chain of cafés grows fast and still makes a loss. Rivals with like margins to come are listed.', 'sales', 'earnings', 'There is no profit to which a price could be related.'),
  item('A shoe maker shows a loss after a strike of five months. Its sales and those of its rivals are of a like kind.', 'sales', 'book', 'The loss of this one year is no yardstick, and sales have held up better.'),
  item('A seller of furniture through the internet has high sales, a small loss and hardly any fixed assets.', 'sales', 'book', 'Neither profit nor book value gives a base.'),
  item('A biscuit maker has earned a steady profit for ten years. Four rivals with like growth and like debt are listed.', 'earnings', 'sales', 'Steady earnings and true rivals are what this ratio needs.'),
  item('A maker of soap shows no special gains or losses. Its rivals pay the same tax and borrow as little.', 'earnings', 'firm', 'With like debt and tax, earnings can be compared at once.'),
  item('A maker of pens grows by 7% a year, just like its three listed rivals, and none of them has loans.', 'earnings', 'book', 'Growth, risk and debt are alike.'),
  item('Two cement makers run like plants. One has large loans and high interest, the other none.', 'firm', 'earnings', 'Interest distorts earnings per share, but not EBITDA.'),
  item('A telecom firm is to be compared with rivals that write off their networks over very different lives.', 'firm', 'earnings', 'EBITDA is taken before depreciation.'),
  item('A buyer wants the whole of a steel maker, with its loans. Rivals are listed, some with much debt and some with little.', 'firm', 'book', 'The buyer pays for the whole firm, and debt differs.'),
  item('A port will be built over four years, then fill up over six. No like port is listed.', 'flow', 'firm', 'Each year is different, and there is no yardstick in the market.'),
  item('A mine will close after eleven years. The output of each year is known.', 'flow', 'earnings', 'A ratio takes a business for granted that goes on. Here the end is known.'),
  item('A company will sell two of its four plants next year and use the money for a new one. A detailed plan is at hand.', 'flow', 'earnings', 'The profit of this year says little about later ones.'),
];

const PEERS: Fact[] = [
  fact('Firms are comparable if growth, risk and payout are alike, and not only the trade.', 'Firms are comparable as soon as they sell the same goods.', 'These three decide the multiple.'),
  fact('A multiple of a loss-making firm should be left out of an average of price-earnings ratios.', 'A multiple of a loss-making firm lowers an average of price-earnings ratios and should be counted.', 'A ratio below nil has no meaning.'),
  fact('The middle value of a list is less open to one odd firm than the average.', 'The average of a list is less open to one odd firm than the middle value.', 'One extreme figure moves the average, and hardly the middle.'),
  fact('If a whole trade is priced too high, a value by multiples is too high as well.', 'A value by multiples is right even if a whole trade is priced too high.', 'Multiples compare with the market. They cannot say if the market is right.'),
  fact('Weights for several multiples are a judgement that has to be explained.', 'Weights for several multiples follow from a fixed rule.', 'They show how far each figure can be trusted for this trade.'),
  fact('A multiple of last year must be used on a figure of last year.', 'A multiple of last year can be used on a figure of next year.', 'Otherwise the growth of a year is counted twice.'),
  fact('Special gains should be taken out of earnings before a multiple is used.', 'Special gains should be left in earnings when a multiple is used.', 'The multiple would treat them as if they came each year.'),
  fact('A price paid for control of a firm is no fair yardstick for a small holding.', 'A price paid for control of a firm is the best yardstick for a small holding.', 'Such prices contain a premium for control.'),
  fact('A multiple of the whole firm has to be used on a figure before interest.', 'A multiple of the whole firm has to be used on the profit after interest.', 'Value and profit have to belong to the same people.'),
  fact('Different ways of booking stocks or leases have to be evened out before firms are compared.', 'Different ways of booking stocks or leases do not matter for multiples.', 'They change earnings and book value without a change in the business.'),
  fact('A firm with a better outlook than its peers can deserve a higher multiple.', 'All firms of one trade deserve the same multiple.', 'Higher growth or lower risk justifies more.'),
  fact('If three methods give very different values, the reasons have to be looked for first.', 'If three methods give very different values, their average is the right value.', 'One input may be wrong, or one method may not fit.'),
];

const REPORTS: Scene[] = [
  { stem: 'A report discounts the free cash flow to equity at the average cost of capital of 11%. The cost of equity is 15%. What is wrong?', correct: 'The rate is too low, so the value of the equity comes out too high', wrong: [err('Nothing, as the average cost of capital fits every kind of cash flow', 'Used one rate for all.', 'Flow and rate have to belong to the same people.', true), err('The rate is too high, so the value of the equity comes out too low', 'Turned the effect round.', '11% is lower than 15%, and a lower rate gives a higher value.'), err('The flow should have been taken before the loans, with 15% as the rate', 'Mixed the two pairs.', 'The flow to the firm goes with 11%, that to equity with 15%.')], why: 'A flow for shareholders alone needs the return that shareholders require.' },
  { stem: 'A report finds a value of the firm by discounting the flow to the firm, divides it by the number of shares and calls the result the value of a share. The company has large loans. What is missing?', correct: 'The loans have to come off before the division', wrong: [err('Interest should have been taken off each year as well as the loans', 'Would count the lenders twice.', 'Either interest is in the flow to equity, or the loans come off at the end.', true), err('The number of shares should include those of the lenders', 'Took lenders for shareholders.', 'Lenders own no shares.'), err('Nothing, as loans are a part of what the company owns', 'Mixed up owning and owing.', 'Loans are a claim on the company.')], why: 'The flow to the firm serves lenders and shareholders. Lenders are paid first.' },
  { stem: 'A forecast lets sales grow by 6% a year for ever after year 5 and sets new fixed assets equal to depreciation, with no rise in working capital. What is the main fault?', correct: 'Growth for ever needs more investment than this', wrong: [err('Depreciation should be nil after year 5, as the forecast ends', 'Took the end of the forecast for the end of the firm.', 'The business goes on, and so does the wear of its plant.', true), err('Growth after year 5 has to be nil in every valuation', 'Made up a rule.', 'A modest growth is usual, if it is paid for.'), err('New fixed assets should be left out after year 5', 'Made the fault larger.', 'Then the plant would even wear out.')], why: 'If new assets only replace old ones, the plant does not grow. The terminal value comes out too high.' },
  { stem: 'A share trades at 9 times earnings, its rivals at 18 times. Half of its profit this year came from the sale of land. What follows?', correct: 'On its lasting profit, it trades at 18 times, just like the others', wrong: [err('It is priced at half of its value, as 9 is half of 18', 'Took the profit as it stands.', 'The sale of land will not come again.', true), err('It is priced at twice its value, as half of the profit is missing', 'Halved the wrong side.', 'With half of the profit, the ratio doubles to 18. That is no more than the rivals have.'), err('No ratio can be worked out for a firm that has sold land', 'Gave up too early.', 'The gain can be taken out of the profit.')], why: 'Without the gain, earnings are half as large, and the ratio is 9 × 2 = 18.' },
  { stem: 'Two companies earn the same EBITDA and are alike in all but their loans. One has none, the other has large ones. Both trade at 8 times EBITDA for the whole firm. What is true of their shares?', correct: 'The shares of the one with loans are worth less in all', wrong: [err('The shares of both are worth the same in all, as the firms are', 'Took the firm for the shares.', 'From one of them, loans have to come off.', true), err('The shares of the one with loans are worth more in all', 'Added the loans.', 'Loans come off the value of the firm.'), err('Nothing can be said without the number of shares', 'Asked for more than needed.', 'The number is needed for one share, and not for all of them together.')], why: 'Value of the firm less loans gives the value of the equity.' },
  { stem: 'A firm has a price-earnings ratio of 30, its rivals of 15. A reader calls it twice too dear. Which fact could speak against this?', correct: 'Its earnings are expected to grow much faster for years', wrong: [err('It has twice as many shares as each of its rivals', 'Took the number of shares for a reason.', 'Price and earnings are both for one share, so their number does not matter.', true), err('Its share costs twice as many rupees as theirs', 'Took the price for a reason.', 'The price in rupees depends on the number of shares.'), err('Its holders require a higher return than theirs', 'Turned an effect round.', 'A higher required return would call for a lower ratio.')], why: 'Growth, payout and risk decide the ratio. A higher one can be right if growth is higher and pays.' },
  { stem: 'A company offers one new share for every four at half of the market price. A holder says: “A gift of half a share price for each new share!” What is right?', correct: 'The gain on the new share is lost on the four old ones', wrong: [err('It is a gift, and the more so the lower the issue price is', 'Forgot the old shares.', 'Their price falls by just the amount that the new share gains.', true), err('The holder loses, as the price falls after such an issue', 'Forgot the new share.', 'It is bought below its later price, which makes up for the fall.'), err('The gain is real, but only for a holder who sells the rights', 'Drew a line that is not there.', 'Selling the rights and using them leave the holder equally rich.')], why: 'With a price of ₹ 100: (400 + 50) ÷ 5 = ₹ 90. The new share gains ₹ 40, and four old ones lose ₹ 10 each.' },
  { stem: 'A valuation by cash flows gives ₹ 410 a share, one by the multiples of rivals ₹ 620. Prices in the whole trade have doubled within a year. What is the best reading?', correct: 'The trade may be priced high, and the multiples carry this over', wrong: [err('The true value is ₹ 515, the average of the two results', 'Averaged without asking why.', 'If one method is distorted, so is the average.', true), err('The cash flows must be wrong, as the market cannot err', 'Trusted the market blindly.', 'Both can be wrong. The gap has to be explained.'), err('The multiples must be right, as they rest on real prices', 'Took a price for a value.', 'Real prices can be too high for a whole trade.')], why: 'Multiples say how a share compares with others. Whether all of them are dear is a question for the cash flows.' },
  { stem: 'An analyst uses the average ratio on **last** year’s earnings of rivals, 20, and multiplies it by the earnings that a company expects for **next** year. Profits in this trade grow by 15% a year. What happens?', correct: 'The value comes out too high, by about the growth of a year', wrong: [err('The value comes out too low, by about the growth of a year', 'Turned the effect round.', 'The earnings of next year are the larger ones.', true), err('The value is right, as 20 is the ratio of the trade', 'Overlooked the year.', 'On next year’s earnings, the rivals trade at 20 ÷ 1.15 = 17.4 times.'), err('The value cannot be worked out without the dividend', 'Asked for more than needed.', 'A multiple of like firms needs no dividend.')], why: 'Multiple and earnings have to be of the same year.' },
  { stem: 'A company pays ₹ 2 a share as dividend. Its free cash flow to equity is ₹ 14 a share, and it holds the rest as cash. A fund wants to buy the whole company. Which base suits the fund best?', correct: 'The free cash flow to equity, as a new owner decides on the payout', wrong: [err('The dividend, as this is all that shareholders receive at present', 'Took the present payout as fixed.', 'Whoever controls the company can change it.', true), err('The profit before tax, as it is the largest of the figures', 'Chose by size.', 'Tax has to be paid, and investment has to go on.'), err('The book value, as cash is a part of the net assets', 'Took a part for the whole.', 'The value of the business lies in later cash flows.')], why: 'Dividends fit a small holder who has to live with the payout. Control changes this.' },
  { stem: 'A valuation gives a firm ₹ 1,000 crore, of which ₹ 1,150 crore are terminal value and −₹ 150 crore the flows of the first four years. What does this tell the reader?', correct: 'The firm invests now, and the whole value rests on later years', wrong: [err('There is a mistake, as flows can never be below nil', 'Took a flow for a value.', 'A growing firm can need more cash than it earns for some years.', true), err('The firm should be closed, as it loses cash at present', 'Looked at the first years alone.', 'The later value is far larger than the cash put in.'), err('The terminal value should be cut to ₹ 850 crore', 'Subtracted once more.', 'The ₹ 1,000 crore already contain both parts.')], why: 'Such a value is uncertain. The reader should see how it changes with growth and with the cost of capital.' },
  { stem: 'A company issues bonus shares, one for each share held. Its price falls from ₹ 800 to ₹ 400. Its price-earnings ratio was 20. What is it now?', correct: '20, as earnings for each share have halved as well', wrong: [err('10, as the price is only half of what it was', 'Changed only the price.', 'The same profit is spread over twice as many shares.', true), err('40, as earnings for each share are now half', 'Changed only the earnings.', 'The price has halved too.'), err('It cannot be said before the next profit is known', 'Asked for more than needed.', 'The issue changes neither profit nor business.')], why: 'A bonus issue cuts the same cake into more pieces. Ratios such as this one stay as they are.' },
];

export const wordTemplates: Template[] = [
  classifyTemplate({ id: 'V20.what-to-do-with-the-item', conceptId: 'c1', difficulty: 'easy', cats: STEPS, items: ITEMS, ask: 'Both free cash flows, to the firm and to equity, are worked out from the profit before interest, after tax. How does this item count for them?', hints: ['Did cash move? If yes: into the business, or between the company and those who finance it?'] }),
  matchTemplate({ id: 'V20.match-the-term', conceptId: 'c5', difficulty: 'easy', intro: 'Match each term with its meaning.', heads: ['Term', 'Meaning'], pairs: TERMS, hints: ['Begin with the term that you know best.'] }),
  classifyTemplate({ id: 'V20.which-way-to-value', conceptId: 'c7', difficulty: 'easy', cats: WAYS, items: FIRMS, ask: 'Which way of valuing fits best?', hints: ['Look for the figure that is normal and comparable here: earnings, book value, sales, or the profit before interest and depreciation.'] }),
  factTemplate({ id: 'V20.true-of-multiples', conceptId: 'c4', difficulty: 'medium', about: 'multiples and what lies behind them', facts: DRIVERS, hints: ['Think of the formula behind each multiple.'] }),
  tfTemplate({ id: 'V20.tf-free-cash-flow', conceptId: 'c2', difficulty: 'medium', facts: FLOWS, hints: ['Whose cash flow is it, and what do these people require?'] }),
  statementsTemplate({ id: 'V20.three-statements-on-like-firms', conceptId: 'c7', difficulty: 'complex', about: 'comparable firms and their multiples', facts: PEERS, hints: ['Ask whether price and figure belong to the same year, the same people and a like business.'] }),
  sceneTemplate({ id: 'V20.fault-in-the-report', conceptId: 'c6', difficulty: 'complex', scenes: REPORTS, hints: ['Whose money is it, of which year, and does it come again?'] }),
].map((t) => twoMarks(t as Template));
