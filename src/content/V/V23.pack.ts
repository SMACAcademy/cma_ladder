/** V23 Mutual funds: parties, schemes and plans: the topic pack. */
import { roundTo, toDecimals } from '@/engine/math/round';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { partiesDrawing } from './V23.drawing';

const T = 'V23';

const concepts: Concept[] = [
  { id: 'c1', title: 'A pool held in trust', oneLiner: 'Many people put money together. Each unit is an equal share, in gains and in losses.', links: ['c2', 'c8'] },
  { id: 'c2', title: 'The parties and who watches whom', oneLiner: 'Founding, watching, investing, keeping and listing lie in different hands.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Open, close-ended, interval', oneLiner: 'When does the fund itself take units back: daily, at the end, or in windows?', links: ['c4', 'c6'] },
  { id: 'c4', title: 'Groups of schemes', oneLiner: 'Equity, debt, hybrid, life cycle, and others such as index funds.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Growth, payout, reinvestment', oneLiner: 'A payout changes the form of the wealth and not its size.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Plans: SIP, SWP and STP', oneLiner: 'A fixed sum goes in, comes out, or changes its scheme on fixed dates.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Direct and regular plan', oneLiner: 'The same portfolio, with or without the cost of a distributor.', links: ['c6', 'c8'] },
  { id: 'c8', title: 'Advantages and limits', oneLiner: 'Spreading, skill and small sums, against costs and the risk of the market.', links: ['c1', 'c7'] },
];

// ---------------------------------------------------------------- the worked examples

export const MONTHLY = 6000;
export const FALL = [50, 40, 30, 40] as const;
export const RISE = [30, 40, 50, 60] as const;
const total = (navs: readonly number[]) => navs.reduce((t, x) => t + MONTHLY / x, 0);
export const UNITS = { fall: total(FALL), rise: total(RISE) };
export const COST = roundTo((4 * MONTHLY) / UNITS.fall, 2);
/** Worth on the last date: the plan, and everything paid at once on the first date. */
export const WORTH = {
  fall: [UNITS.fall * 40, ((4 * MONTHLY) / 50) * 40],
  rise: [UNITS.rise * 60, ((4 * MONTHLY) / 30) * 60],
} as const;

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A company that manages the schemes of a mutual fund is unable to pay its own debts. What happens to the securities in the schemes?',
    hints: ['Who holds the property in the drawing?'],
    working: 'The securities are held in trust for the unit holders. The company only takes the decisions on them.',
    explanation: 'They stay with the trust for the unit holders, and the trustees can appoint another manager. Creditors of the company have no claim on them.',
    choices: [
      ['They are sold to pay the debts of the company', 'Took the manager for the owner.', 'The company manages the pool. It does not own it.', 'key'],
      ['They go to the sponsor, who has founded the fund', 'Took the founder for the owner.', 'The sponsor owns shares of the company, and not the pool.'],
      'They stay in trust for the unit holders',
      ['They belong to the custodian from that day on', 'Took keeping for owning.', 'A custodian keeps securities for others.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A scheme has a NAV of ₹ 40. It pays out ₹ 4 a unit. On the same day its shares rise by enough to lift the NAV by ₹ 1. What is the NAV of the payout option at the end of this day?',
    hints: ['Two things move the NAV on this day.'],
    working: '40 − 4 + 1 = ₹ 37.',
    explanation: '₹ 37. The payout takes ₹ 4 out of each unit, and the market adds ₹ 1. The investor has ₹ 37 in units and ₹ 4 in money, before tax: ₹ 1 more than before.',
    choices: [
      ['₹ 41', 'Left the payout out.', 'The money has left the pool.', 'key'],
      ['₹ 36', 'Left the rise of the shares out.', 'The market moves the NAV on this day too.'],
      ['₹ 45', 'Added the payout.', 'Money that goes out lowers the NAV.'],
      '₹ 37',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**One pool, many owners**',
      'A **mutual fund** collects the money of many people and invests it by a stated aim. In India it is a **trust** that is registered with SEBI. Under this trust there are many **schemes**. Each scheme is a pool of its own, with its own portfolio, accounts and holders.',
      '',
      'The pool is divided into **units**. A unit is an equal share in everything that the scheme owns. Its worth is the **net asset value (NAV)**: what the scheme owns less what it owes, for one unit. How the NAV is worked out, and what loads and returns are, follows in the topic Net asset value, loads and returns.',
      '',
      'A unit is not a deposit. Nobody owes its holder a fixed sum. **Gains and losses both belong to the unit holders.** The manager gets a fee in good and in bad years.',
    ].join('\n'),
  },
  {
    type: 'diagram',
    svg: partiesDrawing,
    alt: 'The sponsor founds the trustee company and the asset management company and pays capital into the second one. The trustee company holds the pool of securities in trust and watches the asset management company, which invests it. The custodian keeps the securities safe. The registrar keeps the list of unit holders, to whom the pool belongs.',
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**When can you leave?**',
      '- **Open-ended:** the fund sells units and takes them back on every business day. It has no end date and must keep some money ready.',
      '- **Close-ended:** units are offered once, for a fixed term. Before its end the way out is a buyer on the stock exchange, often below the NAV. The manager need not keep money ready and can buy bonds that fit the term.',
      '- **Interval:** closed most of the time, and open in short windows that are fixed in advance.',
      '- **Exchange traded fund (ETF):** follows an index or a metal. Its units trade all day like shares. See the topic ETFs, REITs and InvITs.',
      '',
      '**What does it hold?** SEBI sorts open-ended schemes into five groups.',
      '- **Equity:** mainly shares, for example of large, mid-sized or small companies, of one sector, or cheap ones (value).',
      '- **Debt:** loans of a stated term or quality, from overnight and liquid schemes to long bonds of the Government (gilts).',
      '- **Hybrid:** shares and debt together. A **balanced** scheme keeps about half of each. A **balanced advantage** scheme shifts between them. **Arbitrage** earns small gaps between prices.',
      '- **Life cycle:** starts with many shares and moves to debt by a plan, the **glide path**, up to a target year. Since 2026 this group stands in place of the older solution-oriented schemes for retirement and children.',
      '- **Other:** **index funds** and ETFs, which copy an index, and **funds of funds**, which buy units of other schemes.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'One scheme, three options: 1,000 units, NAV ₹ 25, distribution of ₹ 5 a unit, before tax',
      head: ['Option', 'Units after it', 'NAV after it', 'Money received', 'Together'],
      rows: [
        ['Growth', '1,000', '₹ 25', 'None', r(25_000)],
        ['Payout', '1,000', '₹ 20', r(5000), r(25_000)],
        ['Reinvestment', '1,250', '₹ 20', 'None', r(25_000)],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Why the long name?** The official name of the payout option is “payout of income distribution cum capital withdrawal”, in short **IDCW**. It says that a part of the money may be the investor’s own capital. Older papers call it the **dividend** option. A payout is never certain, and it is no gain on top.',
      '',
      '**Three standing orders**',
      '- **Systematic investment plan (SIP):** a fixed sum goes into a scheme on fixed dates.',
      '- **Systematic withdrawal plan (SWP):** a fixed sum comes out. Units are redeemed for it, more of them when the NAV is low.',
      '- **Systematic transfer plan (STP):** a fixed sum moves from one scheme to another, for example from a liquid to an equity scheme. A **switch** does the same in one step.',
      '',
      '**Direct or regular?** Both plans hold the same portfolio. The **regular plan** also pays the distributor who brought the investor. The **direct plan** does not, so its expense ratio is lower and its NAV grows faster. On ₹ 3,00,000 a gap of 0.9% is ₹ 2,700 in one year, and it comes back every year. In return the investor has to choose alone or pay for advice apart.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'example',
    title: 'Worked example: does a monthly plan win?',
    md: [
      `Asha puts ${r(MONTHLY)} into a scheme on four dates. Bala pays ${r(4 * MONTHLY)} on the first date.`,
      '',
      `**The NAV falls and recovers in part: ${FALL.map((x) => `₹ ${x}`).join(', ')}.**`,
      `1. Asha’s units: 120 + 150 + 200 + 150 = **${UNITS.fall}**. Cost of a unit: 24,000 ÷ 620 = **₹ ${toDecimals(COST, 2)}**. The average NAV was ₹ 40.`,
      `2. On the last date Asha has 620 × ₹ 40 = **${r(WORTH.fall[0])}**. Bala has 480 × ₹ 40 = **${r(WORTH.fall[1])}**.`,
      '',
      `**The NAV rises all the time: ${RISE.map((x) => `₹ ${x}`).join(', ')}.**`,
      `3. Asha’s units: 200 + 150 + 120 + 100 = **${UNITS.rise}**, worth **${r(WORTH.rise[0])}** in the end. Bala has 800 units, worth **${r(WORTH.rise[1])}**.`,
      '',
      'So the plan is no machine for profits. With a fixed sum, the average cost is never above the average NAV of the dates. But whether the plan beats a single payment depends on the prices after the first date. Its real strength is order: it saves before the money is spent, and it goes on buying when others are afraid.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why so many parties?**',
      'Whoever invests other people’s money could favour its own firms, hide losses or make securities vanish. So the tasks are split. The manager decides but cannot take the securities. The custodian keeps them but does not decide. The trustees watch the manager on behalf of the unit holders, and most of their directors must be independent of the sponsor.',
      '',
      '**What a fund can do, and what it cannot**',
      '- It can **spread** risk, bring **skill**, deal **cheaply**, take **small sums**, and pay back within days.',
      '- It cannot remove the risk of the whole market, promise a return, or suit each investor alone. Its costs run in bad years too.',
      '- Many schemes do not mean more spreading. Nine schemes of the same kind may hold the same shares.',
      '',
      '**Is a NAV of ₹ 12 cheap and one of ₹ 480 dear?** No. ₹ 4,800 buy 400 units of the first or 10 units of the second. If both portfolios rise by 10%, both investors gain ₹ 480.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Mutual fund', 'A trust that pools the money of many people and invests it by a stated aim. Gains and losses belong to the unit holders.', '₹ 500 from a student, ₹ 5 lakh from a doctor, one portfolio.', 'Taking a unit for a deposit.'),
  card('c1', 'Scheme', 'One pool within a mutual fund, with an aim, a portfolio, accounts and holders of its own.', 'A liquid scheme and an equity scheme of the same fund.', 'Letting one scheme bear the losses of another.'),
  card('c2', 'Sponsor', 'Founds the fund and puts capital into the asset management company.', 'A bank with a long record of profits.', 'Thinking that it stands for the results of the schemes.'),
  card('c2', 'Trustee company', 'Holds the property for the unit holders, appoints the manager and watches it.', 'It asks why bonds of a sister firm were bought.', 'Letting trustees choose the shares.'),
  card('c2', 'Asset management company (AMC)', 'Designs the schemes, invests their money and is paid a fee from the assets.', 'Its fund manager sells steel and buys medicine.', 'Taking it for the owner of the securities.'),
  card('c2', 'Custodian', 'Keeps the securities and settles the trades, but does not choose them.', 'A bank holds the bonds of a scheme.', 'Mixing it up with the registrar.'),
  card('c2', 'Registrar and transfer agent', 'Keeps the list of unit holders, issues and redeems units and sends statements.', 'It enters a new address or a nominee.', 'Mixing it up with the custodian.'),
  card('c3', 'Open-ended scheme', 'Sells and takes back units on every business day and has no end date.', 'An investor redeems on a Tuesday at the NAV of the day.', 'Thinking that the number of units is fixed.'),
  card('c3', 'Close-ended scheme', 'Units are offered once for a fixed term. The way out before its end is the stock exchange.', 'NAV ₹ 15.00, price on the exchange ₹ 13.80.', 'Expecting the NAV before the end of the term.'),
  card('c3', 'Interval scheme', 'Deals with investors only in windows that are fixed in advance.', 'Open in the first week of each quarter.', 'Taking the end of a window for the end of the scheme.'),
  card('c4', 'Index fund and fund of funds', 'An index fund copies an index. A fund of funds buys units of other schemes.', 'Fifty shares in the weights of the index. Units of three schemes.', 'Overlooking that a fund of funds bears costs in two layers.'),
  card('c4', 'Life cycle fund', 'Moves by a plan (glide path) from shares to debt until a target year.', 'A fund with 2045 in its name.', 'Mixing it up with a balanced scheme, whose mixture stays.'),
  card('c5', 'Growth option', 'Nothing is paid out. Gains stay in the scheme and raise the NAV.', 'NAV ₹ 25 stays ₹ 25 when the other option pays out.', 'Thinking that its investors lose the payout.'),
  card('c5', 'Payout option (IDCW)', 'Pays money when the scheme decides so. The NAV falls by this sum. The money may contain capital.', 'NAV ₹ 25, payout ₹ 5, NAV ₹ 20.', 'Counting the payout as an extra gain.'),
  card('c5', 'Reinvestment option', 'The payout buys new units at the lower NAV.', '₹ 5,000 ÷ ₹ 20 = 250 new units.', 'Dividing by the NAV before the payout or by the face value.'),
  card('c6', 'Average cost of a unit in an SIP', 'All money paid in ÷ all units bought. With a fixed sum it is at most the average NAV of the dates.', '₹ 24,000 ÷ 620 = ₹ 38.71, average NAV ₹ 40.', 'Taking the plain average of the NAVs.'),
  card('c6', 'SWP and STP', 'SWP: a fixed sum comes out on fixed dates. STP: a fixed sum moves to another scheme on fixed dates.', '₹ 30,000 a month for a couple. ₹ 20,000 a week from liquid to equity.', 'Taking the payout option for a fixed income.'),
  card('c7', 'Direct and regular plan', 'The same portfolio. The regular plan pays a distributor and has the higher expense ratio.', '1.7% against 0.8%: ₹ 900 a year on ₹ 1 lakh.', 'Thinking that the direct plan is dearer because its NAV is higher.'),
  card('c8', 'What spreading can do', 'It softens the fall of a single security. It does not help when the whole market falls.', 'A share with 5% of the money falls by 60%: the pool loses 3%.', 'Taking nine schemes of one kind for nine times the spreading.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Scheme A has a NAV of ₹ 16 and Scheme B one of ₹ 640. An investor puts ₹ 3,200 into each. In a year both portfolios gain 15%. What does the investor find?',
    hints: ['How many units are bought, and what is each worth later?'],
    working: 'A: 200 units × ₹ 18.40 = ₹ 3,680. B: 5 units × ₹ 736 = ₹ 3,680.',
    explanation: 'Both holdings are worth ₹ 3,680. The level of the NAV does not matter, only its change in per cent.',
    choices: [
      ['The holding in A has gained more, as it has more units', 'Counted units.', 'Each of the 200 units has gained little, each of the five much.', 'key'],
      'Both holdings are worth ₹ 3,680',
      ['The holding in B has gained more, as its NAV rose by ₹ 96', 'Looked at the gain of one unit.', 'There are only five of these units.'],
      ['Both holdings are worth ₹ 3,215', 'Added 15 rupees for 15%.', '15% of ₹ 3,200 is ₹ 480.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A manager runs two debt schemes with the same aim, one open-ended and one close-ended with a term of four years. Why can the second one earn a little more?',
    hints: ['What does each manager have to be ready for on any day?'],
    working: 'Holders of the open-ended scheme may ask for money on any day. The other scheme knows its date of payment.',
    explanation: 'No holder can ask the close-ended scheme for money before the end. So it need not keep idle money and can hold bonds that fall due with the scheme.',
    choices: [
      ['It may charge no expenses during its term', 'Invented an advantage.', 'Expenses are charged in both forms.', 'key'],
      ['Its bonds cannot fail, as they are held to the end', 'Took a fixed term for safety.', 'A borrower can fail on any date.'],
      ['Its units trade on the exchange, which adds interest', 'Linked listing and interest.', 'A sale on the exchange brings nothing to the scheme.'],
      'It need not keep money ready for leaving investors',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A plan buys units for ₹ 9,000 at NAVs of ₹ 45, ₹ 30 and ₹ 36. A second plan buys 250 units on each of the same three dates. Which plan has the lower average cost of a unit, and by how much?',
    hints: ['The second plan buys the same number of units, whatever they cost.'],
    working: 'First: 27,000 ÷ (200 + 300 + 250) = 27,000 ÷ 750 = ₹ 36. Second: (45 + 30 + 36) ÷ 3 = ₹ 37.',
    explanation: 'The plan with the fixed sum, by ₹ 1. It buys more units when they are cheap. The other plan pays the plain average of the NAVs.',
    choices: [
      ['Neither: both have bought 750 units at the same NAVs', 'Looked at the number of units only.', 'The first plan spent ₹ 27,000, the second ₹ 27,750.', 'key'],
      ['The plan with the fixed number, by ₹ 1', 'Turned the result round.', 'A fixed number buys as much on dear days as on cheap ones.'],
      'The plan with the fixed sum, by ₹ 1',
      ['The plan with the fixed sum, by ₹ 7', 'Compared with the cheapest day.', 'The average cost of the first plan is ₹ 36, and not ₹ 30.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A couple needs about ₹ 20,000 each month. It holds units with the payout option, and last year the scheme paid out in only five months. Which change fits the need best?',
    hints: ['Who fixes date and sum of a payout?'],
    working: 'With an SWP the couple fixes both. The scheme redeems units for it.',
    explanation: 'The growth option with a systematic withdrawal plan. Date and sum are then fixed by the couple, as long as units are left. If more is taken out than the scheme earns, the number of units falls until nothing is left.',
    choices: [
      'The growth option with a systematic withdrawal plan',
      ['The payout option of a second scheme as well', 'Hoped that two uncertain incomes make a certain one.', 'Both schemes decide on their own when to pay.', 'key'],
      ['The reinvestment option of the same scheme', 'Took more units for more money in hand.', 'It pays no money at all.'],
      ['The growth option with a systematic transfer plan', 'Mixed up transfer and withdrawal.', 'The money would go into another scheme.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'An investor holds a regular plan and asks a paid adviser for help once a year, for ₹ 6,000. The holding is worth ₹ 5,00,000. The regular plan costs 0.8% a year more than the direct one. What would a move to the direct plan change in a year?',
    conventions: ['The adviser is paid in either case. Leave tax and exit load aside.'],
    hints: ['Which costs fall away, and which stay?'],
    working: '₹ 5,00,000 × 0.8% = ₹ 4,000. The ₹ 6,000 are paid either way.',
    explanation: 'It would save about ₹ 4,000 a year. The investor now pays for advice twice: openly to the adviser, and unseen to the distributor.',
    choices: [
      ['It would cost ₹ 2,000 more', 'Set the adviser against the commission.', 'The adviser is paid in both cases, so this sum does not count.', 'key'],
      ['It would save ₹ 10,000', 'Let the adviser fall away too.', 'The advice goes on.'],
      'It would save about ₹ 4,000',
      ['It would change nothing, as the portfolio is the same', 'Looked at the portfolio and not at the costs.', 'The same portfolio is held at a lower cost.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'In which case do the trustees fail in their duty, although the unit holders have made a profit?',
    hints: ['What do trustees have to watch?'],
    working: 'They have to watch whether rules, aim and fairness are kept. Profit is no measure of this.',
    explanation: 'When the manager leaves the aim of the scheme and nobody objects. Holders chose a certain aim and risk. A lucky result does not heal the breach.',
    choices: [
      ['The NAV rises more slowly than an index', 'Took a weak result for a breach.', 'Trustees do not answer for being behind an index.'],
      'A liquid scheme buys shares, and they do not object',
      ['The manager sells a share that rises later', 'Asked for foresight.', 'Such decisions are the work of the manager.'],
      ['Many holders redeem their units in one month', 'Took leaving investors for a fault.', 'Holders may leave as they like.', 'key'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: a pool, its parties and plans'),
  cardsLevel(T, 2, 'Cards: parties, forms, options and plans'),
  questionLevel(T, 3, 'recognition', 'Who does what?', 10, 0.8, { templateIds: ['V23.match-party-and-part', 'V23.who-does-this-work', 'V23.true-of-a-mutual-fund', 'V23.tf-pool-trust-and-manager'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'Form, wish and first sums', 10, 0.7, { templateIds: ['V23.which-form-has-this-scheme', 'V23.which-plan-fits-this-wish', 'V23.one-bad-share-in-a-pool', 'V23.what-the-regular-plan-costs-more'] }),
  questionLevel(T, 5, 'guided', 'Units in, units out', 8, 0.7, { templateIds: ['V23.average-cost-of-a-unit-in-a-plan', 'V23.units-left-in-a-withdrawal-plan', 'V23.new-units-from-a-distribution', 'V23.leaving-a-close-ended-scheme'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Kinds and advantages', 10, 0.7, { templateIds: ['V23.which-group-of-scheme', 'V23.which-kind-fits-the-stated-wish', 'V23.which-advantage-is-at-work'], handwrittenIds: hwIds(T, 2, 6) }),
  questionLevel(T, 7, 'medium', 'Options and plans', 10, 0.7, { templateIds: ['V23.three-statements-on-growth-and-payout', 'V23.tf-direct-and-regular-plan', 'V23.new-units-from-a-distribution', 'V23.average-cost-of-a-unit-in-a-plan'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Mutual fund', definition: 'A trust registered with SEBI that pools the money of many investors and invests it through schemes.' },
  { term: 'Unit', definition: 'One equal share in the assets of a scheme.' },
  { term: 'Net asset value (NAV)', definition: 'What a scheme owns less what it owes, divided by the number of units.' },
  { term: 'Sponsor', definition: 'The person or company that founds a mutual fund and puts capital into its asset management company.' },
  { term: 'Trustee company', definition: 'The company that holds the property of a mutual fund for the unit holders and watches the manager.' },
  { term: 'Asset management company (AMC)', definition: 'The company that designs the schemes and invests their money for a fee.' },
  { term: 'Custodian', definition: 'The body that keeps the securities of a scheme and settles its trades.' },
  { term: 'Registrar and transfer agent', definition: 'The firm that keeps the records of the unit holders and works through their requests.' },
  { term: 'Folio', definition: 'The account of an investor in the records of a mutual fund.' },
  { term: 'Open-ended scheme', definition: 'A scheme that sells and takes back units on every business day.' },
  { term: 'Close-ended scheme', definition: 'A scheme with a fixed term that takes its units back only when the term is over.' },
  { term: 'Interval scheme', definition: 'A scheme that deals with investors only in windows fixed in advance.' },
  { term: 'IDCW', definition: 'Income distribution cum capital withdrawal: the official name of what was called dividend. It can be paid out, reinvested or transferred.' },
  { term: 'Systematic investment plan (SIP)', definition: 'A standing order that puts a fixed sum into a scheme on fixed dates.' },
  { term: 'Systematic withdrawal plan (SWP)', definition: 'A standing order that redeems units for a fixed sum on fixed dates.' },
  { term: 'Systematic transfer plan (STP)', definition: 'A standing order that moves a fixed sum from one scheme to another on fixed dates.' },
  { term: 'Direct plan', definition: 'The plan of a scheme without a distributor. It has a lower expense ratio and a separate NAV.' },
  { term: 'Glide path', definition: 'The plan by which a life cycle fund moves from shares to debt.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M7',
    unitTitle: 'Mutual funds',
    title: 'Mutual funds: parties, schemes and plans',
    summary:
      'How a mutual fund is built and who watches whom: sponsor, trustees, asset management company, custodian and registrar. Open-ended, close-ended and interval schemes, the groups of schemes, growth, payout and reinvestment, plans for investing, withdrawing and transferring with their sums, direct and regular plans, and what a fund can and cannot do.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
