/** R03.d4: a case without figures to work out. Four hedges of a treasurer, each with one fault, the steps of a sound hedge, and how to judge it at the end of the year. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Fault { text: string; reply: string; guide: string }
const FAULTS: Fault[] = [
  { text: 'We need copper in May and fear dearer copper. So I sold copper futures', reply: '**Wrong side.** Whoever has to buy fears a rise and needs futures that gain in a rise. The futures have to be **bought** (long hedge). As it stands, dearer copper would hurt twice.', guide: 'wrong side, as a user has to buy futures' },
  { text: 'We will sell our silver in the last week of August. I sold futures that expire at the end of July and will do nothing until then', reply: '**Expiry too early.** All of August is open. Take a contract that expires soon **after** the sale, or roll over into the next one at the end of July.', guide: 'expiry before the sale, so a later contract or a renewal is needed' },
  { text: 'Our harvest will be between 300 and 600 tonnes. To be safe, I sold futures for 600 tonnes', reply: '**Too much cover.** In a bad harvest, futures for up to 300 tonnes have no goods behind them. As prices are often high then, they bring a loss. Cover only what is nearly certain, about 300 tonnes.', guide: 'cover for goods that may not exist, so only the certain part is hedged' },
  { text: 'Futures and our goods are not the same, but both prices rise in most years. I sold futures one to one without looking at figures', reply: '**Ratio not worked out.** In a cross hedge, the best ratio is the correlation times the spread of the goods, divided by the spread of the futures. The same figures show how much of the risk goes at all.', guide: 'ratio of least variance not worked out for a cross hedge' },
  { text: 'I hedged our shares by selling index futures of the same value. The shares have a beta of 1.5', reply: '**Beta left out.** The shares lose one and a half times as much as the index. Futures worth 1.5 times the shares are needed for a full cover. As it stands, a beta of 0.5 is left.', guide: 'beta left out, so a third of the market risk is still open' },
  { text: 'Our customers pay us the copper price of the day plus a fixed sum for the work. I bought futures for all the copper that we need', reply: '**No risk to cover.** The customers bear the price of the copper. If it falls, the futures lose, and nothing makes up for it. The futures **create** a risk and should be closed.', guide: 'no open risk, as the customers bear the price' },
  { text: 'We sold our whole stock last week. I kept the futures sold against it, as I expect lower prices', reply: '**The hedge has become a bet.** Without the stock, a rise brings a loss that nothing makes up for. Futures are closed on the day on which the goods are sold.', guide: 'futures kept without a stock, which is a bet' },
  { text: 'I hedged a promise over four years with futures for one month, for the whole quantity. I did not ask the bank for a credit line, as the hedge is safe', reply: '**Cash left out.** If the futures lose, the money falls due every evening, and the gain on the promise comes over years. A credit line, a smaller cover or a limit on the renewals is needed. Each renewal also brings a new basis risk.', guide: 'cash for the daily settlement and the risk of the renewals left out' },
  { text: 'The price moved in our favour, so I closed half of the hedge and will open it again when the price turns', reply: '**A view in place of a rule.** Nobody knows when the price turns. The cover should follow the quantity that is open and not a feeling. If the board wants room for a view, it has to set limits in writing.', guide: 'cover that follows a view, which has to be ruled out or limited' },
];
const FIRMS = [['Kalpaka Group', 'a family firm with farms, metal works and a portfolio of shares'], ['Dakshin Group', 'a group that grows crops, casts metal and holds shares'], ['Uttarayan Group', 'a group with estates, workshops and savings in shares'], ['Garuda Traders', 'a dealer in metals and crops that also invests in shares']] as const;
const LAST = [
  { ask: 'The board asks how it should judge the hedges at the end of the year.', reply: 'Not by the gain or loss of the futures alone. The board should set goods and futures side by side and ask: **was the whole result close to what had been planned?** A loss on the futures next to an equal gain on the goods is a success. It should also ask whether all rules were kept and whether the cash was always there.', guide: 'judged by goods and futures together against the plan, and by the rules' },
  { ask: 'A member of the board says: “If hedging brings no gain on average, let us stop it.”', reply: 'It is true that a hedge brings **no gain on average** and costs a little. What it brings is a steady result. A bad year can no longer endanger loans, wages or a planned investment. If the firm could bear the worst year easily, doing without is a fair choice as well.', guide: 'no gain on average, but a steadier result. The need depends on what the firm can bear' },
  { ask: 'A member of the board asks why a hedge never removes every risk.', reply: 'Because goods and futures are seldom the same. Quality, place, day and quantity may differ, so the **basis** at the end is unknown. There are also risks that no futures cover: a quantity that turns out smaller, a customer who does not pay, and cash for margin calls.', guide: 'basis risk, and risks that futures do not cover' },
] as const;

function build(rng: Rng): DeskSheet {
  const [firm, what] = rng.pick(FIRMS);
  const used = rng.shuffle(FAULTS).slice(0, 4);
  const last = rng.pick(LAST);
  return {
    prompt: {
      text: `${firm} is ${what}. The new treasurer reports to the board on four decisions:\n\n${used.map((e, i) => `${i + 1}. “${e.text}.”`).join('\n')}\n\n(a) Each decision has one main fault. Name it, and say what should be done. (4 marks)\n(b) Set out the steps by which a sound hedge is planned. (2 marks)\n(c) ${last.ask} Give your answer. (1 mark)`,
    },
    conventions: ['Take each decision on its own. No figures have to be worked out.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) Four decisions**', ...used.map((e, i) => `${i + 1}. ${e.reply}`)].join('\n') },
      { text: '**(b) Steps of a sound hedge**\n- **Find what is open:** which price, which quantity, until which day? Which part do customers or suppliers bear?\n- **Choose the side:** sell futures if a fall hurts, buy them if a rise hurts.\n- **Choose the contract:** closest tie to the goods, expiry soon after the day, traded in good number.\n- **Work out the lots:** with the ratio of least variance or with the beta, and decide between a full and a part cover.\n- **Plan the cash** for margins, and **name a person** who watches the hedge, renews it, and closes it together with the goods.' },
      { text: `**(c) Answer to the board**\n${last.reply}` },
    ],
    guide: [
      ...used.map((e, i) => step(1, `Decision ${i + 1}: ${e.guide}`)),
      step(1, 'Steps: open price, quantity and day, then the side and the contract'),
      step(1, 'Steps: number of lots, cash for margins, and a person who watches and closes'),
      step(1, `Board: ${last.guide}`),
    ],
    watch: [
      'Ask first what is open and which move of the price would hurt.',
      'More cover is not always safer. Futures without goods are a bet.',
      'Name the fault and put it right. Half of the mark is for each.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const used = FAULTS.filter((e) => s.prompt.text.includes(e.text));
  const last = LAST.filter((x) => s.prompt.text.includes(x.ask));
  const text = s.answer.map((p) => p.text).join('\n');
  return used.length === 4 && last.length === 1 && text.includes(last[0]?.reply ?? '?') && used.every((e) => text.includes(e.reply) && s.guide.some((g) => g.text.endsWith(e.guide))) && s.checkpoints.length === 0 && s.guide.length === 7;
}

export const theoryUnit = unitsFor('R03')(4, 'Case: four hedges with a fault', 'Four decisions of a treasurer put right, the steps of a sound hedge, and an answer to the board', { build, verify });
