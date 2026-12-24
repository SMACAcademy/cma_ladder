/** K04.d3, theory: a firm whose goods arrive late. Four troubles each met by a principle of re-engineering or a tool of the chain, the fit with the strategy, and the dangers of the change. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './K27.kit';

type Trouble = readonly [name: string, says: string, does: string, danger: string];
interface Case {
  start: string;
  story: string;
  office: readonly Trouble[];
  chain: readonly Trouble[];
  fit: string;
  facts: readonly string[];
}

export const CASES: readonly Case[] = [
  {
    start: 'A firm makes school uniforms.',
    story: 'Parents buy in the two weeks before school starts, and they buy where the right size is on the shelf. A cheaper maker exists, but parents say that it “never has size 32”. The firm holds uniforms for four months of sales, and still turns parents away.',
    office: [
      ['Capture information once', 'An order from a shop is written down by the salesperson, typed by the office and typed again by the store. One order in nine has a wrong size.', 'The salesperson enters the order once, at the shop, and all others read it from there. Two of three chances for a mistake fall away.', 'The old salespeople know which school changes its colour each year, and this is written nowhere. Put it into the new form before they stop writing orders by hand.'],
      ['Let those who do the work decide', 'A shop that wants to swap 20 blue shirts for green ones must wait nine days for the signature of the sales head.', 'The clerk who takes the call may swap goods up to a fixed sum. The system reports odd cases to the head.', 'Clerks may be afraid to decide and go on asking. Train them on real cases, and do not blame anybody for the first honest mistake.'],
      ['Organise around results, not tasks', 'Cutting, sewing and packing each report full work. Yet nobody can say when the order of a certain school will be ready.', 'One team answers for “uniforms of this school on the shelf on time”, from the cloth to the shop.', 'Cutting and sewing lose their own heads and may work against the team. Give the heads a place in it, and measure all by the shelf.'],
    ],
    chain: [
      ['Late finishing', 'Badges are sewn on in December. In June, there are too many shirts of one school and too few of another.', 'Plain shirts go into stock. The badge is sewn on when the orders of a school are known.', 'All badges now have to be sewn on in a few weeks. Without enough hands at that time, the right shirts lie there unfinished. Plan the hands early.'],
      ['Joint planning and forecasting', 'The weaving mill learns of the need for cloth when the order arrives in March, and then works in three shifts at a higher price.', 'Firm and mill set up one plan in autumn, from the number of pupils. The mill can weave evenly.', 'If the plan is too high, the firm sits on the cloth. Agree beforehand who bears the cost of a wrong plan, and look at it again each month.'],
      ['Treating scattered stock as one', 'The shop in the north has 300 uniforms of size 30 too many. The shop in the south has sold out of them.', 'All shops see one stock on the screen, and goods go where they are asked for.', 'A shop may hide its last goods, so as not to lose them. Count the sale for the shop that gives the goods as well.'],
    ],
    fit: 'Parents come because the right size is there, and not because of the lowest price. So the chain must be **quick and close to demand** in the two weeks that count. Full lorries and the cheapest transport matter less.',
    facts: ['parents', 'size', 'school', 'four months'],
  },
  {
    start: 'A firm sells plain cement to builders.',
    story: 'Builders buy where a bag costs least. The cement of all makers is the same. The firm’s bags cost ₹ 9 more than those of its strongest rival, and a study says that the whole difference lies between the works and the building site.',
    office: [
      ['Work on information where it arises', 'Slips on the use of diesel travel from 60 lorries to the head office, where three clerks type them. The report comes seven weeks later.', 'A device in the lorry notes distance and diesel, and works out the use at once. The driver and the depot see it the same day.', 'Drivers may take the device for a spy. Show them the figures first, and share a part of the diesel saved.'],
      ['Let the user of the result do the work', 'A depot that needs rope for its lorries must write to the buying office. This takes 16 days, and the letter costs more than the rope.', 'The depot orders rope itself from an agreed supplier, up to a fixed sum.', 'Depots may buy too much, or dearer goods. Set the sum low, and report the spending of all depots side by side.'],
      ['Organise around results, not tasks', 'An order passes sales, credit, store and transport. It lies for three days between them, and each says that the others are slow.', 'One person takes the order from the call to the building site, with all data on one screen.', 'One person must now know credit, store and tours. Train before the change, and begin with the orders of one depot.'],
    ],
    chain: [
      ['Consolidation of loads', 'Lorries leave the works two thirds full, since each depot is served by a lorry of its own.', 'Depots along one road share a lorry. It runs full, and a bag costs less freight.', 'A shared lorry is slower, and a building site may stand still. Keep a small lorry for urgent orders, at a price of its own.'],
      ['Cross-docking', 'At the depot, all bags are stacked and taken down again, although most are for building sites that wait for them.', 'Bags for known sites go straight from the large lorry to the small one. Only the rest is stacked.', 'If the large lorry is late, the small ones wait, and so do the builders. Fix hours for both, and keep a small stock at the depot.'],
      ['Third-party logistics', 'The firm keeps nine lorries for the season. From July to September they stand in the yard. A transport firm would carry the same bags for less than these lorries cost.', 'A transport firm carries the bags of the season. The nine lorries can be sold, so that their cost really ends.', 'In the season, all makers want lorries at once, and the transport firm may raise its price. Sign the contract for several seasons before the lorries are sold.'],
    ],
    fit: 'Builders look at the price of a bag, and all cement is the same. So the chain must be **cheap**: full lorries, few movements of each bag, an even pace. Speed is worth paying for only where a building site stands still without it.',
    facts: ['builders', 'lorries', 'bag', 'building site'],
  },
  {
    start: 'A firm supplies hospitals with blood tests and reagents.',
    story: 'A hospital that runs out of a reagent must send patients away. So hospitals stay with the supplier that never fails them, even at a higher price. Many reagents go off after ten weeks. Last year, the firm threw away goods worth ₹ 48 lakh, and was still out of stock 90 times.',
    office: [
      ['Capture information once', 'The date up to which a reagent can be used is written on the box, in the store book and on the bill, each time by hand. In 40 cases the three dates differed.', 'The date is read once by a scanner when the goods come in. Store book and bill take it from there.', 'If the system stands still, nobody knows the dates. Print a list each evening, and keep the date on the box.'],
      ['Link parallel work on the way', 'Buying orders reagents, and the service team installs new machines at hospitals. They meet only once a quarter. Twice, reagents came for machines that were not yet there.', 'Both work from one calendar, and talk each week while their work is going on.', 'A calendar that is not kept up misleads both sides. Name one person who answers for it.'],
      ['Let those who do the work decide', 'A nurse calls at night for a hurried delivery. The night desk may not send anything without the store head, who comes at eight.', 'The night desk may send goods up to a fixed sum, and reports in the morning.', 'Goods may leave the store in the wrong order, and the oldest stay behind. Let the system name the box that must go first.'],
    ],
    chain: [
      ['Vendor-managed inventory', 'Each hospital orders by guess. Some hold goods for five months, and others run out.', 'The firm sees the stock of each hospital and refills it in time, the oldest goods first.', 'Hospitals may not like to show their stock. Promise in writing what the figures are used for, and offer something in return, such as no more hurried freight.'],
      ['Barcodes and radio labels', 'Nobody knows which boxes will go off next month until somebody has walked along the shelves.', 'Each box carries a label with its date. The system names the boxes that must go first.', 'Labels on new boxes only would leave the old ones unseen. Label the whole store once, on a day without deliveries.'],
      ['A pull system', 'The firm sends each hospital a fixed parcel a month, whatever it has used.', 'What a hospital has used today is the order for its next delivery.', 'One day with many sick people can empty the shelf. Keep a small safety stock at each hospital for such days.'],
    ],
    fit: 'Hospitals pay for safety and not for the lowest price. So the chain must be **sure and quick**, with small and frequent deliveries. As goods go off after ten weeks, more stock alone would only add to the waste.',
    facts: ['hospital', 'reagent', 'ten weeks'],
  },
];
const ROMAN = ['i', 'ii', 'iii', 'iv'] as const;

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const [office, chain] = [rng.shuffle([...x.office]).slice(0, 2), rng.shuffle([...x.chain]).slice(0, 2)];
  const all = [...office, ...chain];
  return {
    prompt: {
      text: `${x.start} ${x.story}\n\nYou are shown four troubles:\n${all.map((t, i) => `- (${ROMAN[i]}) ${t[1]}`).join('\n')}\n\n(a) What does it mean that the supply chain must follow the strategy of the firm? What kind of chain does this firm need? (1½ marks)\n(b) For points (i) and (ii), name a principle of re-engineering that is broken, and redraw the way of working. (2 marks)\n(c) For points (iii) and (iv), name a tool or a rule of supply chain management that fits, and say how it would work here. (2 marks)\n(d) Name a danger of the change at point (i) and one of the change at point (iii). What should be done about each? (1½ marks)`,
    },
    conventions: ['No calculation is expected. Another principle, tool or danger earns the marks as well, if it fits the trouble and is applied to the case.'],
    checkpoints: [],
    answer: [
      { text: `**(a) Chain and strategy**\nA firm wins either by a low price or by something that buyers value more. Its chain must be built for this. ${x.fit}` },
      { text: ['**(b) The way of working redrawn**', ...office.map((t, i) => `(${ROMAN[i]}) **${t[0]}.** ${t[2]}`)].join('\n') },
      { text: ['**(c) Tools of the chain**', ...chain.map((t, i) => `(${ROMAN[i + 2]}) **${t[0]}.** ${t[2]}`)].join('\n') },
      { text: ['**(d) Dangers**', `- **Point (i):** ${office[0]![3]}`, `- **Point (iii):** ${chain[0]![3]}`].join('\n') },
    ],
    guide: [
      step(0.5, 'The chain has to serve what the firm wins by'),
      step(1, 'The kind of chain that fits this firm, with facts of the case'),
      ...office.flatMap((t, i) => [step(0.5, `Point (${ROMAN[i]}): ${t[0].charAt(0).toLowerCase()}${t[0].slice(1)}`), step(0.5, `Point (${ROMAN[i]}): the new way described for this firm`)]),
      ...chain.flatMap((t, i) => [step(0.5, `Point (${ROMAN[i + 2]}): ${t[0].charAt(0).toLowerCase()}${t[0].slice(1)}`), step(0.5, `Point (${ROMAN[i + 2]}): how it would work here`)]),
      step(1, 'Two dangers that belong to these two changes'),
      step(0.5, 'A remedy for each danger'),
    ],
    watch: [
      'Do not praise speed or low cost as such. Ask what the buyers of this firm come for.',
      'A principle that is only named earns half. Say who does what in the new way.',
      'Fear of the staff is a danger in each firm. Say what is special here.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((v) => s.prompt.text.startsWith(v.start));
  if (!x || s.checkpoints.length > 0) return false;
  const text = s.answer.map((p) => p.text).join('\n');
  const asked = [...s.prompt.text.matchAll(/\n- \(([iv]+)\) (.+)/g)];
  const good = asked.every(([, n, says], i) => {
    const t = (i < 2 ? x.office : x.chain).find((v) => v[1] === says);
    return t !== undefined && text.includes(`(${n}) **${t[0]}.** ${t[2]}`);
  });
  return asked.length === 4 && new Set(asked.map((a) => a[2])).size === 4 && good && s.guide.reduce((t, g) => t + g.marks, 0) === 7 && x.facts.every((w) => (s.prompt.text + text).toLowerCase().includes(w));
}
export const chainUnit = unitsFor('K04')(3, 'Case: a chain that serves nobody well', 'The chain that fits a firm’s strategy, two broken principles of re-engineering, two tools of the chain, and the dangers of the change', { build, verify });
