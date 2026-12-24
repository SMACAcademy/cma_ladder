/** A73.d4: theory in two parts on the form of the statement, items shown apart, notes, and the use of profit. */
import { twoParts, type Part } from './A73.kit';

const PARTS: Part[] = [
  {
    ask: 'How does the Statement of Profit and Loss under Division I differ from a Trading and Profit and Loss Account?',
    answer: {
      text: [
        'Differences:',
        '- **Expenses by nature.** Wages of the factory and salaries of the office stand on one line. A Trading Account separates factory and office.',
        '- **No gross profit.** The form goes from total income and total expenses to profit before exceptional items, before tax, and for the period.',
        '- **Face and notes.** Only main heads are on the face, each with the number of a note that gives the details.',
        '- **Comparative figures** of the year before are shown beside those of the current year.',
      ].join('\n'),
    },
    points: ['Expenses are grouped by nature and not by function', 'There is no gross profit, but other sub-totals are shown', 'Main heads on the face, with details in numbered notes', 'Figures of the year before are given'],
    watch: 'On the form, say what is on the face and what is in the notes. A list of expenses alone earns little.',
  },
  {
    ask: 'Distinguish an exceptional item from an extraordinary item, with one example of each. Where does each stand in the statement?',
    answer: {
      text: [
        'Exceptional and extraordinary items:',
        '- **Exceptional item:** arises from ordinary activities, but its size, nature or incidence is so unusual that it is shown separately. Example: a very large cost of closing a plant.',
        '- **Extraordinary item:** arises from events clearly distinct from ordinary activities, and is not expected to recur often or regularly. Example: loss in an earthquake.',
        '- **Place:** exceptional items come after total expenses, on a line of their own. Extraordinary items follow, and then comes profit before tax.',
        '- Details of both are given in the notes.',
      ].join('\n'),
    },
    points: ['Exceptional item: ordinary activities, unusual size or nature, with an example', 'Extraordinary item: outside ordinary activities and rare, with an example', 'Order in the statement: exceptional items first, then extraordinary items, both before profit before tax', 'Details of both are given in the notes'],
    watch: 'Size alone does not make an item extraordinary. Ask whether it belongs to the ordinary activities.',
  },
  {
    ask: 'What does a company covered by section 135 disclose about corporate social responsibility in its notes? How is the amount spent treated in the statement?',
    answer: {
      text: [
        'The notes give:',
        '- the amount that had to be spent during the year, and the amount spent,',
        '- the shortfall at the end of the year, the total of earlier shortfalls, and the reason for the shortfall,',
        '- the nature of the activities, and dealings with related parties, such as a trust controlled by the company.',
        '- **Treatment:** the amount spent is an expense, charged before profit before tax. It is not an appropriation of profit.',
      ].join('\n'),
    },
    points: ['Amount to be spent, and amount spent', 'Shortfall of the year and of earlier years, with the reason', 'Nature of the activities, and related party transactions', 'The spending is charged as an expense before tax'],
    watch: 'Social responsibility spending is measured by past profits, but it is still an expense of the year.',
  },
  {
    ask: 'Explain how these stand in the statements of a company: (i) a transfer to General Reserve, (ii) an interim dividend paid, and (iii) a final dividend proposed after the year-end.',
    answer: {
      text: [
        'None of the three is an expense:',
        '- **Transfer to General Reserve:** shown under Surplus in the note on Reserves and Surplus, and added to General Reserve there. The law fixes no share of profit that must be moved.',
        '- **Interim dividend paid:** deducted from Surplus in the same note.',
        '- **Proposed final dividend:** not provided for, because the shareholders had not declared it by the year-end. The amount, and the amount per share, are given in the notes.',
        '- The profit for the year is the same with or without them.',
      ].join('\n'),
    },
    points: ['Transfer to reserve shown under Surplus in the note on Reserves and Surplus', 'Interim dividend deducted from Surplus', 'Proposed dividend not provided for, but disclosed in the notes', 'Profit for the year is not changed by any of them'],
    watch: 'A proposed dividend is not a liability on the reporting date. Do not list it among short-term provisions.',
  },
  {
    ask: 'What is a prior period item under AS 5? How does it differ from a change in an accounting estimate? Give an example of each.',
    answer: {
      text: [
        'The two compared:',
        '- **Prior period item:** income or expense that arises now because of an error or omission in the statements of an earlier year. Example: depreciation that was left out last year.',
        '- **Change in estimate:** a judgement is revised because more is known now. Example: the life of a machine is cut from ten years to seven.',
        '- **Treatment:** a prior period item is included in this year’s profit and disclosed separately with its nature and amount. A change in estimate is taken into the profit of this year and of the later years that it affects.',
        '- A revised estimate was not wrong when it was made, so it is not an error.',
      ].join('\n'),
    },
    points: ['Prior period item: an error or omission in earlier statements, with an example', 'Change in estimate: a revised judgement, with an example', 'Treatment of each: separate disclosure this year, against this year and the later years', 'A revised estimate is not the correction of an error'],
    watch: 'Tax of an earlier year assessed at another figure is a new estimate and not a prior period item.',
  },
];

export const theoryUnit = twoParts('A73', 4, 'The form, the notes and items shown apart', 'Two short answers on the statement and what it discloses', PARTS);
