/** V27.d3: a case without sums. Four uses of money are matched with an ETF, a REIT, an InvIT or a small and medium REIT; then one of three shorter questions. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Wish { ask: string; name: string; fit: string; care: string }
const CASES = [
  { adviser: 'Ishani Kulkarni', place: 'an evening class in a town library' },
  { adviser: 'Devika Menon', place: 'a meeting of a housing society' },
  { adviser: 'Harpreet Gill', place: 'an open day of a college of commerce' },
  { adviser: 'Rukmini Das', place: 'a help desk for retired teachers' },
  { adviser: 'Tenzin Wangdi', place: 'a savings circle of hotel staff' },
] as const;

/** One wish is taken from each group, so that each vehicle comes up once. */
const ETFS: Wish[] = [
  { ask: 'I want the return of the large companies as a whole, at a low cost, and I want to see the price while I buy.', name: 'ETF on a share index', fit: 'It holds the shares of the index in their weights, costs little, and trades on the exchange all day.', care: 'Compare price and NAV before buying, and look at the gap between bid and offer.' },
  { ask: 'I would like to own some gold for ten years, but no jewellery and no locker.', name: 'ETF on gold', fit: 'Its units stand for gold held by the fund, and they can be sold on any trading day.', care: 'Gold brings no income. The whole result hangs on its price, less the expenses of the fund.' },
  { ask: 'I have ₹ 80,000 and do not trust managers who choose shares. I have a demat account.', name: 'ETF on a share index', fit: 'Nobody chooses shares, as the fund copies an index. A single unit is enough to begin.', care: 'It falls as deep as the index. A low tracking error is no protection.' },
];
const REITS: Wish[] = [
  { ask: 'I have ₹ 60,000 and would like a part of the rent of large offices, but I want to be able to sell at any time.', name: 'REIT', fit: 'It owns let buildings, hands on at least 90% of its distributable cash, and trades in single units.', care: 'The price moves every day and can be far from the NAV. Tenants may leave.' },
  { ask: 'My flat brings hardly any rent and much trouble. I look for income from property without tenants to look after.', name: 'REIT', fit: 'A manager looks after the buildings, and the rents of many tenants are spread over all units.', care: 'Payments are no fixed interest. Look at the debt and at the leases that end soon.' },
  { ask: 'I should like income from shopping centres and hotels, spread over several cities.', name: 'REIT', fit: 'At least 80% of its assets are finished properties that earn, and most of the cash is paid out every half-year or more often.', care: 'Hotels and shops suffer in a downturn, and so do the payments.' },
];
const INVITS: Wish[] = [
  { ask: 'I would like regular payments from toll roads. I know that a road contract ends one day.', name: 'InvIT offered to the public', fit: 'It holds mostly finished roads, hands on at least 90% of its distributable cash, and trades in single units.', care: 'A part of each payment gives back the price. The yield is higher than the return.' },
  { ask: 'I look for income that does not depend on the number of cars or on shoppers. Power lines with fixed fees would suit me.', name: 'InvIT offered to the public', fit: 'An InvIT with power lines earns a fee for keeping the lines ready, however much electricity flows.', care: 'It may borrow more than a REIT. When interest rates rise, its price can fall.' },
  { ask: 'Our insurance company can place ₹ 5 crore for twenty years and has experts who can judge projects.', name: 'Privately placed InvIT', fit: 'It is made for large investors, from ₹ 25 lakh each, and may hold projects that are still being built.', care: 'Few investors trade the units, so it can take long to find a buyer. The building risk needs a close look.' },
];
const SMALLS: Wish[] = [
  { ask: 'I have sold a plot and want to put ₹ 30 lakh into one particular finished office building in my city.', name: 'Small and medium REIT', fit: 'It has a separate scheme for finished buildings of ₹ 50 crore to less than ₹ 500 crore, from ₹ 10 lakh for each investor.', care: 'All depends on one building. If the main tenant goes, the income goes too.' },
  { ask: 'Friends offer me a share in a warehouse worth ₹ 90 crore, through a website without any licence. Is there a regulated form of this?', name: 'Small and medium REIT', fit: 'It is registered with SEBI and has a trustee, and its schemes are listed. At least 200 investors share one scheme.', care: 'The least sum is ₹ 10 lakh. Without a trustee and a listing, as on the website, a way out is not assured.' },
];

interface Part { ask: string; title: string; points: string[]; guide: string[] }
const SECOND: Part[] = [
  {
    ask: '(b) A listener asks: “Why must a REIT pay out 90% of its cash, while a company may keep its profit?” Give three points. (3 marks)',
    title: '(b) Why the cash is handed on',
    points: [
      '**Purpose.** A REIT is meant to turn buildings into a source of income for many small owners. A company is meant to grow, and its owners accept that profit is kept.',
      '**Conflict of interest.** The manager earns more when the trust is larger. If it could keep the rents, it could buy one building after the other without asking anybody.',
      '**Test for each purchase.** As little cash stays in the trust, large purchases need new loans or new units. Lenders, buyers and unit holders then look at the price.',
    ],
    guide: ['Source of income against growth', 'The manager gains from size, so the cash is taken out of reach', 'Large purchases must stand the test of lenders and holders'],
  },
  {
    ask: '(b) A listener asks: “The price of an ETF keeps to its NAV, but a REIT often trades far below it. Why?” Give three points. (3 marks)',
    title: '(b) Price and NAV',
    points: [
      '**Units can be made and redeemed.** With an ETF, large dealers swap baskets of shares for units and back. If the price leaves the NAV, they earn on the gap and close it.',
      '**Buildings cannot be swapped.** The units of a REIT cannot be handed in for a piece of an office tower. Whoever wants to leave has to find a buyer.',
      '**The NAV itself is of another kind.** Shares have a price each minute. Buildings are valued once a year in full, by estimate, so buyers may trust the figure less or see a fall coming.',
    ],
    guide: ['Creation and redemption close the gap of an ETF', 'No way back from units to buildings', 'Prices of the market against yearly estimates'],
  },
  {
    ask: '(b) A listener asks: “This trust yields 11% and that one 7%. Surely the first is better?” Give three points. (3 marks)',
    title: '(b) Reading a yield',
    points: [
      '**Where does the money come from?** A payment can contain a return of capital or borrowed money. Only what the assets earn can be repeated.',
      '**How long do the assets last?** An office can be let again, while a toll contract ends. Near its end, a high yield mostly gives the price back.',
      '**What risk stands behind it?** High debt, few tenants or a feared cut of the payments press the price down, and this lifts the yield. A high figure can be a warning.',
    ],
    guide: ['Earned cash against returned capital or loans', 'Life of the assets', 'A low price because of risk lifts the yield'],
  },
];

const GROUPS = [ETFS, REITS, INVITS, SMALLS];

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const wishes = rng.shuffle(GROUPS.map((g) => rng.pick(g)));
  const second = rng.pick(SECOND);
  return {
    prompt: { text: `At ${x.place}, ${x.adviser} explains funds and trusts whose units trade on the stock exchange. Four listeners describe what they want:\n${wishes.map((w) => `- “${w.ask}”`).join('\n')}\n\n(a) Which kind of fund or trust fits each wish: an ETF, a REIT, an InvIT, or a small and medium REIT? Give the reason and one point to watch for each. (4 marks)\n${second.ask}` },
    conventions: ['Go by the SEBI rules in force in December 2026. Name the kind of product only. The reasons count more than the figures.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) Four wishes**', ...wishes.map((w, i) => `${i + 1}. **${w.name}.** ${w.fit} To watch: ${w.care.charAt(0).toLowerCase()}${w.care.slice(1)}`)].join('\n') },
      { text: [`**${second.title}**`, ...second.points.map((p, i) => `${i + 1}. ${p}`)].join('\n') },
    ],
    guide: [...wishes.map((w) => step(1, `Part (a): ${w.name}, with the reason and a point to watch`)), ...second.guide.map((g) => step(1, `Part (b): ${g}`))],
    watch: [
      'Begin with what earns the money: shares, gold, rent, or tolls and fees.',
      'Check the least sum. “Small” in small and medium REIT means the size of the buildings.',
      'None of these products promises a return. Say what can go wrong in each case.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const points = s.answer.flatMap((p) => p.text.split('\n')).filter((l) => /^\d\. /.test(l));
  const quoted = s.prompt.text.split('\n').filter((l) => l.startsWith('- '));
  // The n-th wish of the question has its answer in the n-th point, and each group comes up once.
  const paired = quoted.every((q, i) => GROUPS.some((g) => g.some((w) => q.includes(w.ask) && points[i]?.includes(w.fit))));
  const once = GROUPS.every((g) => g.filter((w) => quoted.some((q) => q.includes(w.ask))).length === 1);
  return CASES.some((c) => s.prompt.text.includes(c.adviser)) && s.checkpoints.length === 0 && quoted.length === 4 && points.length === 7 && paired && once && s.guide.length === 7 && s.guide.every((g) => g.marks === 1);
}

export const theoryUnit = unitsFor('V27')(3, 'Case: four wishes, four kinds of unit', 'Matching an ETF, a REIT, an InvIT and a small and medium REIT with the aims of four savers, then the duty to pay out, the price against the NAV, or the reading of a yield', { build, verify });
