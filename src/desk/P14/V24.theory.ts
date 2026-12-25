/** V24.d3: a case without sums. Four notes in the draft of a new mutual fund break the rules; then one of three shorter questions. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Fault { note: string; name: string; rule: string; why: string }
const CASES = [
  { group: 'Arundhati Capital', what: 'a lender to small shops', scheme: 'debt', people: 'shopkeepers' },
  { group: 'Chitrakoot Finance', what: 'a firm that finances farm machines', scheme: 'balanced hybrid', people: 'farmers' },
  { group: 'Narmada Leasing', what: 'a firm that lets out trucks', scheme: 'flexi cap', people: 'drivers and their families' },
  { group: 'Sahyadri Broking', what: 'a stockbroker with forty offices', scheme: 'large cap', people: 'savers in small towns' },
  { group: 'Vaigai Credit', what: 'a lender for two-wheelers', scheme: 'liquid', people: 'small firms with spare cash' },
] as const;

/** One fault is taken from each group, so that the four are of different kinds. */
const FOUNDER: Fault[] = [
  { note: 'Our profits were good in three of the last five years. In the other two we made small losses. We apply as a founder with a record of profits.', name: 'Record of profits', rule: 'A profit is needed in each of the last five years, and ₹ 10 crore a year on average. Three good years were enough only under the old rules.', why: 'With the two losses, only the second route is open, with experienced people and ₹ 150 crore of net worth in the manager.' },
  { note: 'The asset management company starts with a net worth of ₹ 10 crore, as our handbook says.', name: 'Net worth of the manager', rule: 'It has to be at least ₹ 50 crore at all times. ₹ 10 crore was the first figure of the rules of 1996.', why: 'A manager needs means of its own to pay for good people and to answer for its mistakes.' },
  { note: 'We contribute a quarter of the net worth of the asset management company. Friendly investors bring the rest.', name: 'Part of the sponsor', rule: 'The sponsor has to contribute at least 40% of the net worth. An investor who holds 40% or more would count as a sponsor and be tested too.', why: 'Whoever founds the fund must have much to lose if the manager works badly.' },
  { note: 'We also own a fifth of the asset management company of another mutual fund and will keep this holding.', name: 'Holding in a rival', rule: 'A sponsor may not hold 10% or more of the manager of another mutual fund, nor sit on its board.', why: 'The same house would have a say in two funds that should compete for the good of their holders.' },
];
const WATCHERS: Fault[] = [
  { note: 'Of the nine directors of the trustee company, four will be independent, among them the chair.', name: 'Independent trustees', rule: 'At least two-thirds must be independent, so six of nine. An independent chair alone does not heal this.', why: 'In a conflict with the sponsor’s own firm, most of the watchers must be free to say no.' },
  { note: 'One director will sit on the boards of both the trustee company and the asset management company, “to keep the lines short”.', name: 'One person on both boards', rule: 'A director of the asset management company may not serve on the board of a trustee company.', why: 'The trustees judge the work of the manager. Nobody can judge their own work.' },
  { note: 'The trust deed will say that the trustees are free of liability, even for their own negligence.', name: 'Clause on liability', rule: 'A trust deed may not limit the liability of the trustees, nor cover them for negligence.', why: 'The deed is there to protect the unit holders, and not those who should protect them.' },
  { note: 'The trustees will report to SEBI only when something has gone wrong.', name: 'Reports of the trustees', rule: 'They report every half-year, and they check net worth and dealings with the group every quarter.', why: 'Regular checks find a fault while it is small. A report after the damage helps nobody.' },
];
const MONEY: Fault[] = [
  { note: 'The cost of advertising the first scheme, 4% of the money raised, will be charged to this scheme.', name: 'Cost of the launch', rule: 'The asset management company, the trustees or the sponsor bear the cost of a launch. The old limit of 6% is gone.', why: 'The investors’ money is to work for them from the first day in full.' },
  { note: 'Investors pay an entry load of 2%, which goes to the seller.', name: 'Entry load', rule: 'No entry load is allowed. A distributor is paid by trail out of the expenses of the regular plan.', why: 'A payment in advance tempts sellers to talk people into one new scheme after another.' },
  { note: 'Exit loads will be booked as income of the asset management company.', name: 'Exit loads', rule: 'They are credited to the scheme.', why: 'Leaving investors cause costs to those who stay, so these should get the load. The manager must not gain from people who leave.' },
  { note: 'If redemption money is paid late, the scheme will add interest of 4% a year.', name: 'Late redemption money', rule: 'The rate is 15% a year, and the asset management company bears it.', why: 'Otherwise the other holders would pay for a fault of the manager, and at a rate that nobody would notice.' },
];
const HOLDINGS: Fault[] = [
  { note: 'The scheme will buy bonds that our own group places privately, as we know the borrower well.', name: 'Paper of the own group', rule: 'Privately placed and unlisted securities of the sponsor’s group are barred.', why: 'Weak paper of the group could end up with the unit holders, and no market price would show it.' },
  { note: 'When markets have fallen, the scheme will borrow up to half of its net assets to buy cheaply.', name: 'Borrowing', rule: 'A scheme may borrow only for a passing need such as redemptions, up to 20% of its net assets and for six months at most.', why: 'A loan to buy securities multiplies the loss if prices go on falling. The holders have not chosen this risk.' },
  { note: 'Up to 30% of the scheme may be lent to one good borrower.', name: 'One borrower', rule: 'For one borrower the limit is 10% of the NAV with the best rating, and less with a weaker one.', why: 'If this borrower fails, nearly a third of the scheme is in danger. Spreading is the reason why people choose a fund.' },
  { note: 'We may change the aim of the scheme at any time without a notice, as markets change quickly.', name: 'Change of the aim', rule: 'The aim is a fundamental attribute. Holders have to be told in writing, and they may leave at the NAV without exit load.', why: 'They have chosen a certain risk. Nobody may put them into another product unasked.' },
  { note: 'Bonds will be shown at the price that we paid, so that the NAV stays calm.', name: 'Value of the bonds', rule: 'Securities are shown at a fair value: what they could be sold for on that day.', why: 'With old prices, those who buy or leave pay or get the wrong sum, at the cost of the others.' },
];

type Case = (typeof CASES)[number];
interface Part { ask: string; title: string; points: string[]; guide: string[] }
const SECOND: ((x: Case) => Part)[] = [
  (x) => ({
    ask: `(b) Three years later, another group wants to take control of the asset management company of ${x.group}. Which steps are needed, and what can a unit holder do? Give three points. (3 marks)`,
    title: '(b) Change of control',
    points: [
      '**Approval first.** The trustees and SEBI must both agree before the control passes. They ask whether the new owner is fit for the task.',
      '**The holders are told.** They get a written notice, and the details stand on the website of the fund.',
      `**The holders may leave.** They can redeem at the NAV without exit load. Whoever stays keeps the same units, as the securities are held in trust and were never the property of ${x.group}.`,
    ],
    guide: ['Prior approval of trustees and SEBI', 'Written notice to the unit holders', 'Exit at the NAV without load, the units themselves unchanged'],
  }),
  (x) => ({
    ask: `(b) The trustees later want to wind up a ${x.scheme} scheme of the fund. How does this go on, from their decision to the last payment? Give three points. (3 marks)`,
    title: '(b) Winding up',
    points: [
      '**Notice and standstill.** SEBI and the public are told within a day. From then on no units are issued or redeemed, but the units are listed, so that a holder can sell them on an exchange.',
      '**Vote.** The holders decide with one vote a unit. A simple majority of the votes cast is needed. If it is missed, the scheme opens again.',
      '**Order of payment.** The assets are sold in the interest of the holders. Debts come first, then the costs of winding up, and the rest is shared by units. Nobody is promised the last NAV.',
    ],
    guide: ['Notice within a day, no more units issued or redeemed, listing', 'Simple majority of the votes cast, or the scheme opens again', 'Debts, then costs, then the holders by their units'],
  }),
  (x) => ({
    ask: `(b) ${x.group} says: “So many rules make a fund safe. We can tell our ${x.people} that they cannot lose.” Answer with three points. (3 marks)`,
    title: '(b) What rules can do',
    points: [
      '**Rules fight abuse, not price risk.** They keep the manager from helping itself, from hiding costs and from betting on one name. A fall of the whole market reaches the holders all the same.',
      '**The words would mislead.** A return or the safety of the capital may be promised only where a guarantee and the one who gives it are named. Units are no deposits.',
      `**Better words.** Tell the ${x.people} what a ${x.scheme} scheme holds, how its risk is rated on the risk-o-meter, what it costs in a year, and for how long the money should stay.`,
    ],
    guide: ['Rules fight abuse and hidden costs, not the risk of the market', 'No promise without a named guarantee', 'What should be said instead: holdings, risk, costs, time'],
  }),
];

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const faults = rng.shuffle([rng.pick(FOUNDER), rng.pick(WATCHERS), rng.pick(MONEY), rng.pick(HOLDINGS)]);
  const second = rng.pick(SECOND)(x);
  return {
    prompt: { text: `${x.group}, ${x.what}, wants to found a mutual fund and to begin with a ${x.scheme} scheme for ${x.people}. The draft of its papers says:\n${faults.map((f) => `- “${f.note.replace(/“/g, '‘').replace(/”/g, '’')}”`).join('\n')}\n\n(a) Which rule does each of the four notes break, and what does this rule protect? (4 marks)\n${second.ask}` },
    conventions: ['Go by the SEBI rules in force in December 2026. Where a limit is known, name it, but the reason counts more than the figure.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) Four notes against the rules**', ...faults.map((f, i) => `${i + 1}. **${f.name}.** ${f.rule} ${f.why}`)].join('\n') },
      { text: [`**${second.title}**`, ...second.points.map((p, i) => `${i + 1}. ${p}`)].join('\n') },
    ],
    guide: [...faults.map((f) => step(1, `Part (a): ${f.name}, with the rule and its reason`)), ...second.guide.map((g) => step(1, `Part (b): ${g}`))],
    watch: [
      'Say what the rule asks for and whom it protects. “Not allowed” alone is half an answer.',
      'Some figures in older books come from the rules of 1996. The rules of 2026 have replaced them.',
      'The pool belongs to the unit holders. Test each note by asking who gains from it.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const points = s.answer.flatMap((p) => p.text.split('\n')).filter((l) => /^\d\. /.test(l));
  const quoted = s.prompt.text.split('\n').filter((l) => l.startsWith('- '));
  const groups = [FOUNDER, WATCHERS, MONEY, HOLDINGS];
  const one = groups.every((g) => g.filter((f) => points.some((p) => p.includes(f.rule) && p.includes(f.why))).length === 1);
  return CASES.some((c) => s.prompt.text.startsWith(c.group)) && s.checkpoints.length === 0 && quoted.length === 4 && points.length === 7 && one && s.guide.length === 7 && s.guide.every((g) => g.marks === 1);
}

export const theoryUnit = unitsFor('V24')(3, 'Case: a draft that breaks four rules', 'Finding the rule behind each fault in the papers of a planned fund, then a change of control, a winding up, or the limits of what rules can do', { build, verify });
