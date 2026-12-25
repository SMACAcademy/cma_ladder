/** V23.d3: a case without figures. A plan for a new mutual fund mixes up the parties in four places; then one of three shorter questions. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Fault { note: string; fault: string; remedy: string; guide: string }
interface Case { group: string; what: string; faults: readonly [Fault, Fault, Fault, Fault]; scheme: string; holds: string; term: string; seller: string }

const CASES: Case[] = [
  {
    group: 'Nandini Finance', what: 'a lender for scooters and tractors',
    faults: [
      { note: 'The board of the trustee company will be filled with five directors of Nandini Finance, “who know the business”.', fault: 'The trustees have to watch the manager, which belongs to Nandini Finance as well. Directors of the same house would hardly speak against it.', remedy: 'Most directors of the trustee company must be independent of the sponsor.', guide: 'Trustee board from the sponsor’s house: no independent watcher' },
      { note: 'The fund manager will keep all bonds and shares in the safe of the asset management company.', fault: 'One body would decide on the securities and keep them too. Nobody would notice if some were missing.', remedy: 'A separate custodian keeps the securities and settles the trades.', guide: 'Securities kept by the manager: a separate custodian is needed' },
      { note: 'Weak loans of Nandini Finance will be sold to the liquid scheme, “as they pay more interest”.', fault: 'The scheme exists for its unit holders and not for the lender’s balance sheet. High interest here is a sign of risk.', remedy: 'The manager must refuse, and the trustees have to review dealings with the group.', guide: 'Weak loans of the group pushed into a scheme: the unit holders come first' },
      { note: 'If the equity scheme has a bad year, money will be moved to it from the liquid scheme.', fault: 'Each scheme belongs to its own holders. The liquid scheme would pay for a risk that its holders never took.', remedy: 'Portfolio and accounts of each scheme stay apart.', guide: 'Money moved between schemes: each scheme has its own holders' },
    ],
    scheme: 'a scheme of small companies whose shares can seldom be sold quickly', holds: 'shares of small companies', term: 'five years', seller: 'a team of 600 sellers in small towns',
  },
  {
    group: 'Saptarishi Bank', what: 'a bank with branches in four States',
    faults: [
      { note: 'The bank will tell the fund manager each Monday which shares to buy.', fault: 'The sponsor would invest the money of the unit holders by its own wishes. It owns a part of the manager, and not the pool.', remedy: 'The asset management company decides alone, by the aim of each scheme, and the trustees watch it.', guide: 'Sponsor gives orders on shares: investing is the manager’s task' },
      { note: 'The offer paper will say: “The good name of Saptarishi Bank makes sure that you get your money back.”', fault: 'A unit is not a deposit. The sponsor does not stand for losses, so the sentence misleads savers.', remedy: 'The paper must name the risk openly and claim no safety that nobody gives.', guide: 'Promise of safety by the bank’s name: units are no deposits' },
      { note: 'To save rent, the trustee company will have no staff and will sign whatever the manager sends.', fault: 'Trustees hold the property for the unit holders. To sign unread papers is to give up this duty.', remedy: 'They need people and reports of their own, and must review the manager’s work regularly.', guide: 'Trustees who sign unread: the duty to watch is given up' },
      { note: 'The list of unit holders will be kept by hand in the branch where each unit was sold.', fault: 'Nobody would know the full number of units on a day, so the NAV and requests to redeem would go wrong.', remedy: 'One registrar and transfer agent keeps all records in one place.', guide: 'Records of holders in the branches: a registrar is needed' },
    ],
    scheme: 'a scheme that lends to road builders for a fixed time', holds: 'loans to road builders', term: 'four years', seller: 'the counters of its branches',
  },
  {
    group: 'Meenakshi Holdings', what: 'an owner of textile mills and a broking house',
    faults: [
      { note: 'All orders of the schemes will go through the broking house of the group at its usual high charge.', fault: 'The group would earn from each trade, and the unit holders would pay for it. The manager might even trade too often.', remedy: 'Brokers are chosen for price and service. Dealings with the group are limited and reported to the trustees.', guide: 'All orders to the group’s broker at a high charge: a conflict of interest' },
      { note: 'The managing director of the asset management company will also chair the trustee company.', fault: 'The chair of the watchers would have to judge the chair’s own work.', remedy: 'Nobody may sit on both boards.', guide: 'One person on both boards: nobody can watch their own work' },
      { note: 'New shares of the mills will be bought for the equity scheme until all of them are sold.', fault: 'The purchase would help the mills to raise money. It has nothing to do with the aim of the scheme, and it puts too much into one group.', remedy: 'The manager buys only what serves the holders, within the limits for one company and for the sponsor’s group.', guide: 'Scheme buys the group’s own shares: not for the holders, and too much in one place' },
      { note: 'The NAV will be told to investors once a year, “so that they do not worry”.', fault: 'Without a NAV nobody can buy, redeem or judge the scheme fairly.', remedy: 'The manager works out and publishes the NAV every business day.', guide: 'NAV told once a year: it is needed for every purchase and redemption' },
    ],
    scheme: 'a scheme for bonds that all fall due in the same month', holds: 'bonds that are bought to be held until they fall due', term: 'three years', seller: 'the desks of its broking house',
  },
  {
    group: 'Uttara Insurance Agency', what: 'a seller of insurance to families',
    faults: [
      { note: 'The agency itself will hold all shares and bonds in its own name.', fault: 'If the agency failed, its creditors might reach for the savers’ securities.', remedy: 'The property is held in trust by the trustee company for the unit holders.', guide: 'Securities in the sponsor’s name: they must be held in trust' },
      { note: 'The asset management company will get no capital. “It only manages money of others.”', fault: 'A manager without money of its own can neither pay for good people nor stand by its faults.', remedy: 'The sponsor has to put capital into it, and a least net worth has to be kept.', guide: 'Manager without capital: the sponsor has to pay capital in' },
      { note: 'The registrar will decide which bonds are bought, as it has the best computers.', fault: 'The registrar keeps the list of holders. To choose bonds takes other knowledge and another duty.', remedy: 'The asset management company invests. The registrar works through the requests of holders.', guide: 'Registrar chooses bonds: tasks mixed up' },
      { note: 'Trustees will be paid a share of the profits of the asset management company.', fault: 'The more the manager earns from the holders, the more its watchers would get. They would lose their independence.', remedy: 'Trustees get a fee that does not hang on the manager’s profit.', guide: 'Trustees paid from the manager’s profit: independence lost' },
    ],
    scheme: 'a scheme for bonds of housing cooperatives, which hardly anyone trades', holds: 'bonds that hardly anyone trades', term: 'six years', seller: 'its 2,000 agents',
  },
  {
    group: 'Kaustubha Jewels', what: 'a chain of jewellery shops',
    faults: [
      { note: 'The gold of the planned gold scheme will be stored in the shops and may be used for rings, “if it is put back later”.', fault: 'The gold belongs to the unit holders. The shops would borrow it without a right and without payment.', remedy: 'A custodian keeps the gold apart from the goods of the sponsor.', guide: 'Gold of the scheme used in the shops: a custodian has to keep it' },
      { note: 'The first trustees will be the owner, the owner’s son and the shop manager.', fault: 'All three depend on the sponsor. In a conflict nobody would speak for the unit holders.', remedy: 'Most directors of the trustee company must be independent.', guide: 'Trustees from the family and the shop: no independence' },
      { note: 'The shops will tell buyers that units earn “at least as much as a fixed deposit”.', fault: 'The price of gold can fall. Nobody has promised to make up a loss.', remedy: 'Say that the NAV follows the price of gold, both ways.', guide: 'Least return promised at the counter: the NAV follows the price of gold' },
      { note: 'The sponsor will also be its own asset management company, “to keep it simple”.', fault: 'The money of the schemes and the risks of the jewellery trade would lie in one firm.', remedy: 'A separate company with capital and people of its own manages the schemes under a contract with the trustees.', guide: 'Sponsor as its own manager: a separate company is needed' },
    ],
    scheme: 'a scheme for loans to small workshops, which cannot be sold before they are repaid', holds: 'loans to small workshops', term: 'three and a half years', seller: 'its 140 shops',
  },
];

interface Part { ask: string; title: string; points: string[]; guide: string[] }
const SECOND: Record<'form' | 'plans' | 'fail', (x: Case) => Part> = {
  form: (x) => ({
    ask: `(b) The group also plans ${x.scheme}. Should it be open-ended or close-ended with a term of ${x.term}? Give three points. (3 marks)`,
    title: '(b) Form of the scheme',
    points: [
      `**Close-ended fits what the scheme holds.** An open-ended scheme must pay leaving investors on any business day. For ${x.holds} that would mean a forced sale at a poor price.`,
      `**The manager gains freedom.** With a term of ${x.term} no idle money has to be kept, and the holdings can be chosen to fall due or to be sold by its end.`,
      '**The holders pay for this with a loss of freedom.** Before the end they can only sell on the stock exchange, where the price is often below the NAV. The offer paper has to say so clearly, and the units have to be listed.',
    ],
    guide: ['Open-ended would force sales, close-ended fits the holdings', `Term of ${x.term}: no idle money, holdings matched to the end`, 'Way out only through the exchange, often below the NAV'],
  }),
  plans: (x) => ({
    ask: `(b) The group wants to sell the units through ${x.seller} and to offer a regular plan only. Explain with three points why a direct plan is needed beside it, and what it does not give. (3 marks)`,
    title: '(b) Direct plan',
    points: [
      `**Not every investor uses ${x.seller}.** Whoever comes straight to the fund should not pay a commission for a service that was not used.`,
      '**Same portfolio, lower costs.** The direct plan leaves the commission out of its expense ratio. So it has a NAV of its own, which grows a little faster year after year.',
      `**It gives no advice.** Its investors have to choose and watch the scheme alone. For somebody who needs the help of ${x.seller}, the regular plan can be worth its cost, provided that the cost is shown openly.`,
    ],
    guide: [`Investors who do not use ${x.seller} need not pay for them`, 'Same portfolio with a lower expense ratio and a NAV of its own', 'No advice in the direct plan; the regular plan pays for help'],
  }),
  fail: (x) => ({
    ask: `(b) A saver asks: “What becomes of my money if the asset management company of ${x.group} goes bankrupt?” Answer with three points. (3 marks)`,
    title: '(b) If the manager fails',
    points: [
      '**The securities are safe from its creditors.** They are held in trust for the unit holders and kept by a custodian. They are not property of the asset management company.',
      '**The trustees act.** They can end the agreement with the manager by the rules and appoint another one, or have the schemes wound up and the money paid out.',
      `**The market risk stays.** The unit holders own the pool at its worth on the day. Neither the trustees nor ${x.group} make good a fall in prices.`,
    ],
    guide: ['Securities are held in trust and not reachable for creditors', 'Trustees appoint another manager or have the schemes wound up', 'The worth of the units still moves with the market'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const second = SECOND[rng.pick(['form', 'plans', 'fail'] as const)](x);
  const faults = rng.shuffle(x.faults);
  return {
    prompt: { text: `${x.group}, ${x.what}, wants to found a mutual fund. The draft of its plan contains these notes:\n${faults.map((f) => `- ${f.note}`).join('\n')}\n\n(a) Say for each note what is wrong with it, and what should be done instead. (4 marks)\n${second.ask}` },
    conventions: ['Answer in full sentences and link each point to the case. Limits in per cent or rupees need not be quoted.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) Four faults in the plan**', ...faults.map((f, i) => `${i + 1}. **${f.guide.split(':')[0]}.** ${f.fault} ${f.remedy}`)].join('\n') },
      { text: [`**${second.title}**`, ...second.points.map((p, i) => `${i + 1}. ${p}`)].join('\n') },
    ],
    guide: [...faults.map((f) => step(1, `Part (a): ${f.guide}`)), ...second.guide.map((g) => step(1, `Part (b): ${g}`))],
    watch: [
      'Ask of each note: who founds, who watches, who invests, who keeps, who keeps the list?',
      'The money belongs to the unit holders. A rule that helps the sponsor at their cost is wrong.',
      'Name the remedy as well as the fault. Half an answer earns half the mark.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((c) => s.prompt.text.startsWith(c.group));
  const points = s.answer.flatMap((p) => p.text.split('\n')).filter((l) => /^\d\. /.test(l));
  return x !== undefined && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && x.faults.every((f) => s.prompt.text.includes(f.note) && points.some((p) => p.includes(f.fault) && p.includes(f.remedy)));
}

export const theoryUnit = unitsFor('V23')(3, 'Case: a mutual fund planned badly', 'Finding four mix-ups between the parties of a planned fund, then the form of a scheme, the direct plan, or a manager that fails', { build, verify });
