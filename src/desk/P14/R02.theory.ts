/** R02.d4: a case without figures to work out. Three needs, a forward or futures for each, a comparison, and a remark of a director. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

type Tool = 'Forward' | 'Futures' | 'Neither';
interface Need { text: string; tool: Tool; reply: string; guide: string }
const NEEDS: Need[] = [
  { text: 'An order from abroad brings 1,86,500 dollars on 23 June. The firm has little cash for daily payments', tool: 'Forward', reply: 'Sell the dollars forward to a bank. Sum and day are odd, and a forward can match both. Nothing is paid before 23 June, so no cash is needed on the way.', guide: 'sale by forward, as sum and day fit and no daily cash is needed' },
  { text: 'The firm needs 37 tonnes of a special alloy in May. No exchange trades it, and one supplier makes it', tool: 'Forward', reply: 'Buy it forward from the supplier. There are no futures on this alloy. As the firm depends on one partner, it should check whether the supplier can deliver, and agree a penalty.', guide: 'purchase by forward from the supplier, with a check of the partner' },
  { text: 'A plot of land will be bought from a neighbour in one year, and both sides want to fix the price now', tool: 'Forward', reply: 'Sign a private contract to buy in a year. No two plots are alike, so an exchange cannot trade them. A down payment gives some security.', guide: 'private forward contract, as each plot is one of a kind' },
  { text: 'A bank loan in euros falls due on 9 November in one sum, and the firm has had trouble with its book-keeping', tool: 'Forward', reply: 'Buy the euros forward from a bank for 9 November. One contract and one payment are easy to handle. Futures would mean daily bookings and margin calls that somebody has to watch.', guide: 'purchase by forward, as one payment is easy to handle' },
  { text: 'About 50 tonnes of copper will be needed during the next months. Nobody knows yet when, and the plan may change', tool: 'Futures', reply: 'Buy copper futures and sell them bit by bit as the metal is bought. They can be closed on any trading day, so a change of the plan does no harm.', guide: 'purchase of futures, as they can be closed on any day' },
  { text: 'The firm holds shares of many companies and is worried about the next two months, but it does not want to sell the shares', tool: 'Futures', reply: 'Sell futures on an index. This takes the risk of the market away for a short time and costs little. No partner would have to be found for a forward on this mix of shares.', guide: 'sale of index futures for two months while the shares are kept' },
  { text: 'A trading partner with weak credit offers the firm a fixed price for its silver in three months. Silver is traded on an exchange in the same purity', tool: 'Futures', reply: 'Sell silver futures. With the weak partner, the contract would be worth least when it is needed most: if the price falls, the partner may fail. On the exchange, the clearing corporation stands in between.', guide: 'sale of futures, as the clearing corporation replaces a weak partner' },
  { text: 'The firm wants to fix the price of its cotton for only ten days, until a buyer signs. It may have to end the contract sooner', tool: 'Futures', reply: 'Sell cotton futures and buy them back on the day the buyer signs. The market is open every day, and the costs of dealing are small. A forward would have to be ended with the consent of the partner.', guide: 'sale of futures, bought back on the day of the signature' },
  { text: 'The firm hopes to win a contract abroad. If it wins, it will receive dollars, and if not, nothing', tool: 'Neither', reply: 'Both would bind the firm even if the contract is lost. It would then have to deliver dollars that it does not have. An **option** to sell dollars fits: it can lapse, and the premium is the most that can be lost.', guide: 'neither, as both bind. An option can lapse' },
  { text: 'The treasurer has read that sugar will get dearer and wants to buy it for later, although the firm neither uses nor sells sugar', tool: 'Neither', reply: 'The firm has no risk in sugar, so this would be a bet and no hedge. The small margin makes a large loss easy.', guide: 'neither, as it would be a bet without a risk to cover' },
];

interface Remark { says: string; answer: string; guide: [string, string] }
const REMARKS: Remark[] = [
  { says: 'Futures for December stand above the price of today. So the market is sure that prices will climb.', answer: 'The gap is mostly the **cost of carry**: whoever buys for December saves the interest and the storage until then. Good news goes into the price of today at once. If futures stood higher only because of hopes, dealers would buy now, store, and sell futures until the gap was gone.', guide: ['the gap shows the cost of holding, not a forecast', 'arbitrage would remove a gap that rests on hopes'] },
  { says: 'We lost on our futures last year, although we sold our goods at a better price than planned. So hedging does not pay.', answer: 'The loss and the better price belong together. A hedge takes away the **gain as well as the loss** of the price. The firm got the price that it had fixed, and this was the aim. A hedge is judged by whether the result was known in advance, and not by the result of the futures alone.', guide: ['futures and goods must be seen together', 'the aim is a known result and not a gain'] },
  { says: 'The margin is only 10% of the value. So we cannot lose more than 10%.', answer: 'The margin is a **security and no limit**. The loss runs on the whole value: if the price moves 15% against the firm, 15% of the value is lost, which is one and a half times the margin. Calls ask for the money day by day. If they are not met, the position is closed at a loss.', guide: ['the loss runs on the whole contract value', 'margin calls ask for more, and the position may be closed'] },
  { says: 'If the price goes the wrong way, we simply do not take the goods.', answer: 'This would be right for an **option**, whose holder may let it lapse and has paid a premium for this right. A forward and futures bind both sides. Whoever does not perform is in default, pays damages and loses the margin.', guide: ['only the holder of an option may step back', 'default means damages and the loss of the margin'] },
  { says: 'Futures are safer than forwards, so a hedge with futures leaves no risk at all.', answer: 'The risk of a partner who fails is small indeed, thanks to margins and the clearing corporation. But another risk is left: size, date or quality of the futures may not fit the goods (**basis risk**). And cash may run short if margin calls come before the goods are sold.', guide: ['the credit risk is small, but a basis risk is left', 'margin calls need cash before the goods are sold'] },
];
const FIRMS = [['Uttarayan Foods', 'a maker of sweets'], ['Dakshin Castings', 'a maker of parts for pumps'], ['Vasudha Garments', 'an exporter of clothes'], ['Garuda Cycles', 'a maker of bicycles'], ['Tarang Glass', 'a maker of bottles'], ['Brahmi Papers', 'a paper mill']] as const;

function build(rng: Rng): DeskSheet {
  const [firm, what] = rng.pick(FIRMS);
  const [f, g, n] = (['Forward', 'Futures', 'Neither'] as const).map((k) => rng.shuffle(NEEDS.filter((x) => x.tool === k))) as [Need[], Need[], Need[]];
  const used = rng.shuffle([f[0], g[0], rng.bool(0.6) ? n[0] : rng.bool() ? f[1] : g[1]] as Need[]);
  const remark = rng.pick(REMARKS);
  return {
    prompt: {
      text: `${firm} is ${what}. The board has never used derivatives. The finance head lists three plans:\n\n${used.map((x, i) => `${i + 1}. ${x.text}.`).join('\n')}\n\nA director says: “${remark.says}”\n\n(a) For each plan, say whether a forward, futures or neither of them fits, and give your reasons. (3 marks)\n(b) Compare forwards and futures by the way they are made, the risk that the other side fails, and the payments on the way. (2 marks)\n(c) Comment on the director’s remark. (2 marks)`,
    },
    conventions: ['Take each plan on its own. No figures have to be worked out.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) The three plans**', ...used.map((x, i) => `${i + 1}. **${x.tool}.** ${x.reply}`)].join('\n') },
      {
        text: '**(b) Forward against futures**',
        tables: [{ head: ['Point', 'Forward', 'Futures'], rows: [
          ['How it is made', 'In private, for any size, quality and date', 'On an exchange, in standard lots and dates'],
          ['Other side fails', 'A real danger. The firm has to know its partner', 'Small: margins, and the clearing corporation in between'],
          ['Payments on the way', 'As a rule none. All falls due on the last day', 'Margin at the start, gains and losses every day'],
        ] }],
      },
      { text: `**(c) The remark**\n${remark.answer}` },
    ],
    guide: [
      ...used.map((x, i) => step(1, `Plan ${i + 1}: ${x.guide}`)),
      step(1, 'Private and made to measure against standard and on an exchange'),
      step(1, 'Risk of the partner against margins, and one payment against daily payments'),
      step(1, `Remark: ${remark.guide[0]}`),
      step(1, `Remark: ${remark.guide[1]}`),
    ],
    watch: [
      'Ask first whether the firm has a risk at all. Without one, a derivative is a bet.',
      'Odd sums and dates speak for a forward, an open date for futures.',
      'A forward and futures bind the firm. Only an option can lapse.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const used = NEEDS.filter((x) => s.prompt.text.includes(x.text));
  const text = s.answer.map((p) => p.text).join('\n');
  const remark = REMARKS.filter((x) => s.prompt.text.includes(x.says));
  return used.length === 3 && remark.length === 1 && text.includes(remark[0]?.answer ?? '?') && used.every((x) => text.includes(`**${x.tool}.** ${x.reply}`)) && s.checkpoints.length === 0 && s.guide.length === 7;
}

export const theoryUnit = unitsFor('R02')(4, 'Case: forward, futures or neither?', 'Three plans of a firm with the right contract for each, a comparison of forwards and futures, and a remark of a director', { build, verify });
