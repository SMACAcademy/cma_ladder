/** F05.d1: theory. The three categories, or the stages of a firm, in four points; hedge funds, conditions or SEBI in three. */
import { theoryUnit } from './F01.kit';

interface Story { firm: string; tells: string; idea: string; grown: string }

const STORIES: Story[] = [
  { firm: 'Neelam Capital', tells: 'Neelam Capital manages money for wealthy families. It wants to register its first alternative investment fund with SEBI, and its partners do not agree on what the fund should do.', idea: 'an app that reads old land records', grown: 'a maker of ceiling fans with 2,000 workers' },
  { firm: 'Silverleaf Advisers', tells: 'Silverleaf Advisers has managed a mutual fund scheme for years. It now thinks of a private fund for large investors. The compliance officer asks for a clear note before any money is taken.', idea: 'a kit that finds leaks in village water pipes', grown: 'a chain of forty eye hospitals' },
  { firm: 'Banyan Partners', tells: 'Banyan Partners has been asked by an engineering college how former students could put money into firms founded on the campus, and what other private funds do.', idea: 'a drone that sprays coconut trees', grown: 'a family-owned biscuit factory' },
  { firm: 'Meridian Trustees', tells: 'Meridian Trustees looks after several funds. A new trustee, who comes from a school and not from finance, asks for an introduction to private funds and their regulator.', idea: 'a sensor that warns of falling rocks', grown: 'a bus company with routes in five States' },
  { firm: 'Coral Bay Finance', tells: 'Coral Bay Finance has clients who want “something other than shares and mutual funds”. Its head wants to explain the choices and the risks to them before anything is offered.', idea: 'a cheap test for the quality of milk', grown: 'a cement works that wants to double its output' },
  { firm: 'Saffron Hill', tells: 'Saffron Hill plans three funds: one for young firms, one for large stakes and one for trading. A lawyer says that they cannot all follow the same rules.', idea: 'a robot that sorts plastic waste', grown: 'a printer of school books with six presses' },
];

export const fundsUnit = theoryUnit('F05', 1, 'Theory: private funds and SEBI', 'Four points on the categories of funds or the stages of a firm, then three on hedge funds, conditions or SEBI', {
  stories: STORIES,
  conventions: ['Use the rules in force in December 2026.'],
  first: (x) => [
    {
      ask: `Explain to ${x.firm} what an alternative investment fund is, and describe its three categories with an example of each.`,
      title: 'Alternative investment funds',
      points: [
        '**Meaning.** It is a pool of money, registered with SEBI, that collects large sums privately from a limited number of investors and invests them by a stated policy. Mutual funds, family trusts and trusts for employees are left out.',
        '**Category I.** Funds for fields that are thought good for the economy or society, such as young firms, small firms, infrastructure or social aims. An example is a venture capital fund.',
        '**Category II.** Funds that fit neither of the others and do not borrow in order to invest. Examples are private equity funds and debt funds.',
        '**Category III.** Funds with complex trading strategies, which may use borrowed money and derivatives. An example is a hedge fund.',
      ],
      guide: ['Private, registered pool with a stated policy', 'Category I, with an example', 'Category II, with an example', 'Category III, with an example'],
    },
    {
      ask: `Two firms look for money: the founders of ${x.idea}, and the owners of ${x.grown}. Explain which private funds suit them, how such funds help beyond money, and how they earn.`,
      title: 'Funds for each stage of a firm',
      points: [
        `**Angels.** For ${x.idea} the first money may come from an angel fund. Its members are experienced and wealthy, and each decides on every single firm.`,
        '**Venture capital.** Once there is a product, a venture capital fund can follow. It pays in stages tied to goals and helps with staff, contacts and advice on the board.',
        `**Private equity.** The owners of ${x.grown} are past this. A private equity fund buys a large stake, often with a say in how the firm is run, and improves it.`,
        '**Exit.** None of them asks for interest. The gain comes when the stake is sold after some years, by a listing or to another buyer. Many young firms fail, so the few that succeed must bring in a lot.',
      ],
      guide: ['Angel fund for the idea', 'Venture capital: stages and advice', 'Private equity for the grown firm', 'Earning at the exit, and the risk'],
    },
  ],
  second: (x) => [
    {
      ask: 'Describe three ways in which a hedge fund tries to earn, and name the danger in each.',
      title: 'Ways of a hedge fund',
      points: [
        '**Selling short.** The fund sells borrowed shares and hopes to buy them back at a lower price. If the price rises instead, there is no ceiling to the loss.',
        '**Arbitrage.** The fund buys a thing where it is cheap and sells it where it is dear at the same time. Costs may eat up the small gap, or one side of the trade may fail.',
        '**Leverage.** The fund borrows in order to hold more. This raises the gain if the assets earn more than the loan costs, and deepens the loss if they do not.',
      ],
      guide: ['Selling short, with its danger', 'Arbitrage, with its danger', 'Leverage, with its danger'],
    },
    {
      ask: `State three conditions that a scheme of a Category II fund of ${x.firm} would have to keep, and give the reason for each.`,
      title: 'Three conditions, any that apply',
      points: [
        '**Large sums from few.** The corpus must be at least ₹ 20 crore, each ordinary investor puts in at least ₹ 1 crore, and there may be at most 1,000 of them. The risks are for people who can bear a loss.',
        '**Spread.** Not more than 25% of the investable funds may go into one company, so that one failure does not ruin the fund.',
        '**Own money of the manager.** The manager or sponsor keeps at least 2.5% of the corpus or ₹ 5 crore, whichever is lower, in the fund. This ties the manager to the result. A fee given up does not count.',
      ],
      guide: ['Size, least sum or number, with the reason', 'Limit for one company, with the reason', 'Continuing interest or another condition, with the reason'],
    },
    {
      ask: 'What are the aims of SEBI, and in which three ways does it use its powers? Give an example of each way.',
      title: 'SEBI and its powers',
      points: [
        '**Making rules.** SEBI serves three aims: to protect investors, and to develop and regulate the market. To this end it issues regulations and circulars that bind everyone, such as rules on what an offer document must contain.',
        '**Carrying them out.** It registers brokers, funds and rating agencies, inspects their books and inquires into trades that look suspicious.',
        '**Deciding cases.** After a hearing it can bar a person from the market, impose a penalty or order that gains be given back. An appeal goes to the Securities Appellate Tribunal.',
      ],
      guide: ['The aims, and making rules, with an example', 'Carrying out the rules, with an example', 'Deciding cases, with an example'],
    },
  ],
  watch: [
    'Venture capital is in Category I, and private equity is in Category II.',
    'Do not write that hedge funds are safe because of their name.',
    'If you give a limit, say which category it holds for.',
  ],
});
