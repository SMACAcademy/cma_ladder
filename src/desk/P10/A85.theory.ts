/** A85.d3: theory. Two of several short questions on events after the reporting period, 3½ marks each. */
import { twoParts, type Part } from './A73.kit';

const BANK: Part[] = [
  {
    ask: 'What are events after the reporting period? Distinguish adjusting from non-adjusting events, with two examples of each.',
    answer: { text: 'They are good and bad events between the last day of the year and the day on which the board approves the accounts for issue.\n- **Adjusting.** The event gives evidence of conditions that existed at the year-end. The figures are changed.\n- **Examples.** A court rules on an accident of the old year. A customer who was in trouble at the year-end goes bankrupt.\n- **Non-adjusting.** The event points to conditions that arose later. The figures stay, and a material event is disclosed.\n- **Examples.** A fire destroys a plant in April. Market prices of shares fall after 31 March.' },
    points: ['The time: from the year-end to the approval by the board', 'Adjusting: evidence of conditions at the year-end, figures changed', 'Non-adjusting: conditions that arose later, figures unchanged, disclosed if material', 'Two examples of each'],
    watch: 'The date of the news does not decide. Ask when its cause arose.',
  },
  {
    ask: 'How are dividends treated that are declared after the year-end but before the accounts are approved? Give the reason.',
    answer: { text: 'Such a dividend is not a liability on the last day of the year.\n- **Reason.** On that day nobody had declared it, so the company owed nothing. A final dividend is recommended by the board and is owed only when the shareholders declare it.\n- **Disclosure.** The notes tell readers of the dividend.\n- **Effect.** It lowers the retained earnings of the year in which it is declared. A final dividend for 2025-26 that was declared in August 2026 is deducted in 2026-27.\n- **AS 4.** The treatment is the same, unless a law asks for a liability.' },
    points: ['No liability at the year-end', 'Reason: no duty existed, as it had not been declared', 'Disclosed in the notes', 'Deducted in the year of declaration, or the same rule in AS 4'],
    watch: 'Name the reason. “It is paid next year” is not the reason, as trade payables are also paid next year.',
  },
  {
    ask: 'When may a company not prepare its accounts on the going concern basis, although the cause arose after the year-end?',
    answer: { text: 'The view on going concern takes in everything up to the approval of the accounts.\n- **Rule.** The basis is given up if management decides after the year-end to liquidate the company or to cease trading, or has no realistic choice but to do so.\n- **Reason.** The effect is so wide that a change in single figures would not be enough. So the whole basis of the accounts changes.\n- **Disclosure.** The notes say that the accounts are not prepared as a going concern, on what basis they are prepared, and why.\n- **Doubt only.** If the company means to go on but its future is in serious doubt, the basis stays and the material uncertainty is disclosed.' },
    points: ['Decision to liquidate or cease trading, or no realistic other choice', 'Whole basis changes, as the effect is too wide for adjustments', 'Disclosure of the fact, the basis and the reason', 'Serious doubt: basis stays, uncertainty disclosed'],
    watch: 'Closing one plant of many does not end the going concern basis. The view covers the company as a whole.',
  },
  {
    ask: 'A company under Ind AS broke a covenant of a long-term loan in February 2027, and the bank waived the breach in April 2027. How is the loan shown on 31 March 2027? When would it stay non-current?',
    answer: { text: 'The loan is shown as current on 31 March 2027.\n- **Reason.** A liability is non-current only if the company has, on the last day of the year, the right to put off payment for at least twelve months. After the breach the bank could ask for the money at any time.\n- **Waiver of April.** For years that begin on or after 1 April 2026 it does not change the class of the loan. It is a non-adjusting event, which is disclosed. In accounts for 2025-26 and before, such a waiver still kept the loan non-current.\n- **Non-current** it would be if the bank had agreed by 31 March to give time of at least twelve months after that day.\n- **Later covenants.** A covenant that has to be met only after the year-end does not make the loan current.' },
    points: ['Current on 31 March 2027', 'Reason: no right at the year-end to put off payment for twelve months', 'Waiver after the year-end does not help, but is disclosed', 'Non-current if time of twelve months was given by the year-end'],
    watch: 'Many older answers show the loan as non-current. Mention that the rule changed for years from 1 April 2026.',
  },
  {
    ask: 'State three differences between Ind AS 10 and AS 4.',
    answer: { text: 'Both standards sort events in the same way and look up to the approval by the board. They differ on these points:\n- **Place of disclosure.** Ind AS 10 has material non-adjusting events disclosed in the notes. AS 4 has them disclosed in the report of the approving authority, which is the report of the board.\n- **Going concern.** If the company is no going concern, Ind AS 10 asks for another basis of accounting. AS 4 asks for assets and liabilities to be adjusted.\n- **Contingencies.** AS 4 still covers contingencies for which no other standard has rules, such as doubtful trade debts. Ind AS 10 does not deal with them.\n- **Dividends in assets other than cash.** Ind AS 10 has an appendix on them. AS 4 has no such rule.' },
    points: ['Notes against the report of the board', 'Another basis against adjusted figures if there is no going concern', 'Contingencies still in AS 4', 'One more, such as dividends in other assets or the date of approval'],
    watch: 'The treatment of dividends declared in cash after the year-end is alike in both. It is not a difference.',
  },
  {
    ask: 'What does Ind AS 10 ask a company to disclose?',
    answer: { text: 'Readers have to know up to which day the accounts reflect events, and what happened of importance up to that day.\n- **Approval.** The date on which the accounts were approved for issue, and who approved them. If the owners or others may change the accounts after issue, this is stated too.\n- **Non-adjusting events.** For each material kind: its nature, and an estimate of its effect or a statement that none can be made.\n- **Updated notes.** If news comes in on conditions that existed at the year-end, the notes on them are updated, even if no figure changes. An example is the state of a lawsuit that is a contingent liability.\n- **Examples of events.** Buying a large business, a fire in a plant, a restructuring that is announced, a large issue of shares.' },
    points: ['Date of approval and who approved', 'Nature and estimated effect of material non-adjusting events', 'Notes on conditions of the year-end updated', 'An example of an event that is disclosed'],
    watch: 'Adjusting events are not listed here, as they are in the figures already.',
  },
  {
    ask: 'A company under Ind AS declares a dividend that is paid in assets other than cash. How is it accounted for?',
    answer: { text: 'Ind AS 10 deals with this in an appendix.\n- **When.** The liability is recorded once the dividend has been duly approved and the company can no longer call it off. For a final dividend this is the day on which the shareholders declare it.\n- **Measure.** The liability is the fair value of the assets that will be handed over. It is charged to equity. At each year-end and on the day of settlement it is measured again, and the change goes to equity too.\n- **Settlement.** The difference between the liability and the carrying amount of the assets goes to profit or loss.\n- **Example.** Land is carried at ₹ 30,00,000 and has a fair value of ₹ 42,00,000. The dividend is ₹ 42,00,000, and there is a gain of ₹ 12,00,000 on settlement.\n- **Limits.** The rule is not for assets that stay under the same control. All owners of a class have to be treated alike.' },
    points: ['Liability once the dividend is declared', 'Fair value of the assets, charged to equity, and changes in it as well', 'Difference on settlement in profit or loss', 'Example with figures, or the limits of the rule'],
    watch: 'Two things go to two places: changes in the liability to equity, and the difference on settlement to profit or loss.',
  },
];

export const theoryUnit = twoParts('A85', 3, 'Theory: events after the year-end', 'Two short answers with examples', BANK);
