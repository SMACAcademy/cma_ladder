/** A87.d4: theory. Two of several short questions on earnings per share, 3½ marks each. */
import { twoParts, type Part } from './A73.kit';

const BANK: Part[] = [
  {
    ask: 'What are potential equity shares? When are they dilutive, and when anti-dilutive?',
    answer: { text: 'A potential equity share is a contract that may give its holder an equity share later. Examples are options, convertible debentures and convertible preference shares.\n- **Dilutive:** if they became shares, earnings per share from continuing operations would fall, or a loss per share would rise.\n- **Anti-dilutive:** if they became shares, earnings per share would rise, or a loss per share would fall. They are left out of the diluted figure.\n- **Example.** Basic earnings per share are ₹ 8. Debentures that would add ₹ 3 for each extra share are dilutive. Those that would add ₹ 10 are anti-dilutive.' },
    points: ['Meaning, with two examples', 'Dilutive: earnings per share would fall', 'Anti-dilutive: earnings per share would rise, so left out', 'An example with figures, or the case of a loss'],
    watch: 'In a year of loss, options lower the loss per share. So they are left out, although they add shares.',
  },
  {
    ask: 'Explain how a bonus issue and a cash issue at the market price differ in the number of shares used for earnings per share.',
    answer: { text: 'What matters is whether money came in with the new shares.\n- **Cash issue.** New money comes in and works from the date of issue. So the new shares are weighed by the part of the year that is left. Earlier years are not changed.\n- **Bonus issue.** More shares come in with no money. The number of shares is raised as if the bonus had been given at the start of the earliest year shown, and earlier figures are restated.\n- **Example.** On 1,00,000 shares, an issue of 40,000 for cash after six months counts as 20,000. A bonus of 40,000 on the same date counts as 40,000, last year included.\n- **After the year-end.** A bonus before the accounts are approved changes the figures. A cash issue does not.' },
    points: ['Cash issue weighed by time, with the reason', 'Bonus carried back and earlier years restated, with the reason', 'An example with figures', 'Treatment after the year-end'],
    watch: 'Give the reason: whether money came in. The rule alone is half an answer.',
  },
  {
    ask: 'State three differences between Ind AS 33 and AS 20.',
    answer: { text: 'The way of working is nearly the same. The two standards differ on these points:\n- **Diluted figure.** AS 20 lets small and medium-sized companies leave it out. Ind AS 33 has no such relief.\n- **Continuing operations.** Ind AS 33 asks for figures per share from continuing operations as well as for total profit. AS 20 uses profit from continuing activities only to test for dilution.\n- **Extraordinary items.** AS 20 also asks for figures without extraordinary items. Under Ind AS no item is extraordinary.\n- **Compulsory conversion.** Ind AS 33 counts such shares in the basic figure from the date of the contract. AS 20 has no rule of its own.' },
    points: ['Relief for small and medium-sized companies under AS 20', 'Figures for continuing operations under Ind AS 33', 'Extraordinary items under AS 20', 'One more, such as compulsory conversion or the note on anti-dilutive shares'],
    watch: 'The bonus, rights and option rules are alike in both. Do not list them as differences.',
  },
  {
    ask: 'How is the effect of share options on diluted earnings per share worked out? Give an example.',
    answer: { text: 'The options are taken as used on the first day of the year, or on their issue if that is later.\n- **Money received.** It is taken to buy shares at the average market price of the period. These shares are fairly priced and do not dilute.\n- **Free shares.** The rest of the shares are given for nothing. Only these are added to the number of shares, and earnings do not change.\n- **Example.** Options on 40,000 shares at ₹ 60, with an average market price of ₹ 80: 40,000 − 40,000 × 60/80 = 10,000 shares are added.\n- If the option price is above the average market price, the options are left out.' },
    points: ['Money taken to buy shares at the average market price', 'Only the free shares are added, with earnings unchanged', 'An example with figures', 'Options priced above the market are left out'],
    watch: 'Use the average market price of the period. The closing price has no place here.',
  },
  {
    ask: 'In what order are several kinds of potential equity shares tested, and why?',
    answer: { text: 'Each kind is tested by itself, one after the other.\n- **Measure.** For each kind, divide the earnings that conversion would add by the shares that it would add.\n- **Order.** Begin with the lowest result and go on to the highest. Options usually come first, as they add nothing to earnings.\n- **Test.** A kind is taken in only if it lowers the figure reached so far. The first one that would raise it is left out, and so are those after it.\n- **Reason.** This order gives the lowest diluted figure, which is the warning that holders need. In another order a kind that raises the figure might be taken in.' },
    points: ['Earnings for each extra share worked out for each kind', 'From the lowest to the highest', 'Compared with the figure reached so far', 'Reason: the lowest possible diluted figure'],
    watch: 'A kind may lie below the basic figure and still be left out, because the figure has come down in the meantime.',
  },
  {
    ask: 'How are preference dividends treated in basic earnings per share?',
    answer: { text: 'Earnings per share measures what is left for equity holders. So dividends that belong to preference shareholders come off first.\n- **Cumulative, classified as equity.** The dividend of the year is deducted from profit after tax, declared or not, as it is owed before any equity dividend.\n- **Arrears.** Dividends of earlier years that are paid now are not deducted. They lowered the earnings of those years.\n- **Non-cumulative.** Only a dividend declared for the year is deducted.\n- **Classified as a liability.** The dividend is a finance cost in profit or loss. It is not deducted a second time.' },
    points: ['Cumulative dividend deducted, declared or not', 'Arrears left out, with the reason', 'Non-cumulative only if declared', 'Dividend on shares that are a liability already charged'],
    watch: 'What was paid in the year does not decide. Ask what is owed for the year.',
  },
  {
    ask: 'How are put options that a company has written on its own shares treated in diluted earnings per share? Give an example.',
    answer: { text: 'With a written put option the holder may make the company buy back its shares at a fixed price.\n- **When they dilute.** Only if the fixed price is above the average market price of the period. Then the company would pay more than the shares are worth.\n- **Method of Ind AS 33.** The company is taken to issue enough shares at the average market price to raise the money for the buy-back. The shares issued, less those bought back, are added to the number of shares. Earnings stay as they are.\n- **Example.** Put options on 6,000 shares at ₹ 100, average market price ₹ 80. Money needed: ₹ 6,00,000. Shares to be issued: 6,00,000 ÷ 80 = 7,500. Added: 7,500 − 6,000 = 1,500 shares.\n- **Options bought by the company.** Put or call options that the company itself holds on its own shares are left out, as they would be anti-dilutive.' },
    points: ['Meaning, and dilutive only if the fixed price is above the average market price', 'Shares taken as issued at the average price to pay for the buy-back', 'Example with figures', 'Options held by the company itself are left out'],
    watch: 'Do not use the method for share options given to others. Here money goes out, and the shares issued to raise it dilute.',
  },
];

export const theoryUnit = twoParts('A87', 4, 'Theory: earnings per share', 'Two short answers with examples', BANK);
