/** F01.d1: theory. The aim of finance or the agency problem in four points, and a shorter part in three. */
import { theoryUnit } from './F01.kit';

interface Story { firm: string; tells: string; cut: string; perk: string; force: string }

const STORIES: Story[] = [
  { firm: 'Godavari Paints', tells: 'The managing director of Godavari Paints wants to stop all tests of new colours, so that profit is higher this year. The founder’s family, which holds most of the shares but does not work in the firm, is not happy.', cut: 'tests of new colours', perk: 'a second head office by the sea', force: 'paints without lead are asked for in more and more countries' },
  { firm: 'Pennar Tools', tells: 'The new chief of Pennar Tools is paid a share of each year’s profit. In the first month the chief halves the budget for the training of workers. Many small shareholders ask questions at the yearly meeting.', cut: 'the training of workers', perk: 'a company plane that is hardly used', force: 'machines controlled by computers need other skills than before' },
  { firm: 'Mahanadi Milk', tells: 'Mahanadi Milk has just sold shares to 40,000 people. The managers, who own very few shares, put off the repair of the cooling plants. This year’s profit will be the best ever.', cut: 'the repair of the cooling plants', perk: 'the sponsoring of a cricket team that the chief likes', force: 'power for cooling costs more every year' },
  { firm: 'Sabari Softwares', tells: 'Sabari Softwares is owned by several funds and run by hired managers. The managers want to drop the work on the next product, which costs money now and sells only in three years.', cut: 'the work on the next product', perk: 'pay that is far above that of similar firms', force: 'buyers now rent programs by the month and no longer buy them once' },
  { firm: 'Bhavani Textiles', tells: 'Bhavani Textiles exports towels. To show a higher profit, its managers have stopped checking the quality of each lot. The shareholders live in many cities and seldom hear from the firm.', cut: 'the checks of quality', perk: 'long trips abroad with little business in them', force: 'the rupee and the dollar move against each other every day' },
  { firm: 'Tapti Hotels', tells: 'Tapti Hotels wants to report a record profit. The managers have cancelled the yearly painting and the fire drills in all nine houses. Lenders and shareholders learn of it from a newspaper.', cut: 'painting and fire drills', perk: 'free suites for friends of the managers', force: 'guests compare prices and ratings on their phones within seconds' },
];

export const aimsUnit = theoryUnit('F01', 1, 'Theory: profit, wealth and those who decide', 'The aim of a firm or the agency problem in four points, then three points on a shorter question', {
  stories: STORIES,
  first: (x) => [
    {
      ask: `“What raises profit is good for the owners.” Explain, in four points, why the wealth of the shareholders is a better aim than profit. Use the case of ${x.firm}.`,
      title: 'Why wealth is the better aim',
      points: [
        `**Time.** Profit adds up rupees of different years as if they were alike. Wealth discounts them. ${x.firm} gains at once by stopping ${x.cut}, but may lose cash for many years after.`,
        '**Risk.** A profit figure does not show how sure it is. Wealth allows for risk, since risky cash is discounted at a higher rate.',
        '**Clear meaning.** Profit may be before or after tax, in total or for each share, and it depends on accounting methods. Wealth rests on cash and is seen in the market price of the shares.',
        '**Long view.** Profit of one year tempts managers to cut what brings cash later. The price of a share looks at all the years to come, so it falls when the future of the firm is harmed.',
      ],
      guide: ['Time: later and earlier rupees are not alike, with the case', 'Risk: allowed for by wealth and not by profit', 'Meaning: profit is vague and depends on methods', 'Long view: a gain of one year may harm later cash'],
    },
    {
      ask: `What is the agency problem? Give two causes and name the three costs that it brings, with examples from a firm like ${x.firm}.`,
      title: 'The agency problem',
      points: [
        `**Meaning and first cause.** Owners leave decisions to managers who act for them. The aims of the two differ: owners want lasting value, while managers may prefer high pay, perks or an easy life. An example is ${x.perk}.`,
        '**Second cause.** Managers know more about the firm than the owners do. So the owners cannot tell at once whether a poor result comes from bad luck or from bad decisions.',
        '**Monitoring and bonding costs.** Owners pay to watch the managers, for example by an audit or a committee of independent directors. Managers accept ties that show good faith, such as holding shares for years.',
        `**Residual loss.** Some value is lost in spite of all control. Stopping ${x.cut} for the sake of one good year is such a loss, if owners would never have agreed to it.`,
      ],
      guide: ['Meaning, and the first cause: aims that differ, with an example', 'Second cause: managers know more', 'Monitoring and bonding costs, with an example of each', 'Residual loss, with an example'],
    },
  ],
  second: (x) => [
    {
      ask: `Suggest three steps that would bring the interests of the managers of ${x.firm} closer to those of the owners.`,
      title: 'Bringing interests together',
      points: [
        '**Pay for lasting results.** Give a part of the pay in shares that may be sold only after some years, in place of a share of one year’s profit.',
        '**A board that watches.** Independent directors and an audit committee review large decisions and the accounts, and the board can replace a manager who fails.',
        '**Open reports.** Tell shareholders in time what is spent, what is cut and why. Bad decisions are harder to hide, and buyers of the shares can react.',
      ],
      guide: ['Pay tied to value over several years', 'An active board with independent members', 'Timely and open reports to shareholders'],
    },
    {
      ask: 'Describe the three main decisions of financial management, with one question that each of them answers.',
      title: 'Three decisions',
      points: [
        `**Investment.** Money is placed in long-lived assets and in working capital. The question is which use earns more than the funds cost, for example whether ${x.cut} should go on.`,
        '**Financing.** Money is raised from owners and lenders. The question is which mix of debt and equity gives the lowest cost at a risk that the firm can bear.',
        '**Dividend.** Profit is split between payment and growth. The question is whether the firm can use the money better than the owners could themselves.',
      ],
      guide: ['Investment, with its question', 'Financing, with its question', 'Dividend, with its question'],
    },
    {
      ask: `How has the work of a head of finance changed? Give three points, and use one of them to show what ${x.firm} has to face today.`,
      title: 'The changing work of the finance head',
      points: [
        '**From cash to choice.** At first the finance manager raised funds and looked after cash. When present values came into use, the choice of investments became a part of the work.',
        '**From figures to strategy.** Today the head of finance is a partner of the chief executive, advises the board on value and risk, and speaks to lenders and investors.',
        `**A moving world.** Rivals, technology, rates, tax and care for nature reach the cash of the firm. For ${x.firm} this means that ${x.force}. The plans for money have to allow for it.`,
      ],
      guide: ['From raising funds to choosing investments', 'From reporting to strategy and advice', 'Forces from outside, tied to the firm'],
    },
  ],
  watch: [
    'Do not write that profit is useless. It pays for growth and shows efficiency, but it is not enough as an aim.',
    'Tie at least two of your points to the firm in the question.',
    'An example is worth more than a second definition.',
  ],
});
