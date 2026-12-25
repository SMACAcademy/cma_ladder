/** V22.d4: a case of words. Four letters on durations, convertibles and warrants; for each the advice, its ground, and the risk that is left. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

const PAPERS = ['Money and Reason', 'The Careful Saver', 'Finance in Plain Words', 'The Treasurer’s Post', 'Bonds and Balances'] as const;

interface Letter {
  tell: string;
  advice: string;
  ground: string;
  left: string;
  /** For the guide. */
  look: string;
  why: string;
}
const LETTERS: Letter[] = [
  { tell: '“Our temple trust must repair its roof in six years. A dealer offers us a coupon bond that is repaid in six years, and calls it a perfect fit.”', advice: 'Take a coupon bond that runs **somewhat longer**, so that its duration is six years, or a zero coupon bond that is repaid in six years.', ground: 'The duration of a coupon bond is **shorter than its life**. With the bond on offer, coupons must be placed anew for years, and a fall of rates would leave too little.', left: 'The match has to be checked every year, and it does not help if the issuer fails to pay.', look: 'longer coupon bond or zero coupon bond for the horizon', why: 'duration shorter than life, so coupons to be placed anew' },
  { tell: '“We run a pension fund. Our promises have a duration of 14 years, our bonds one of five. Rates have been falling for a year, and although our bonds gained, we are worse off. How can that be?”', advice: '**Lengthen the bonds** step by step, with long bonds of low coupon or without coupons.', ground: 'The promises react to the yield almost **three times as strongly** as the bonds. When rates fall, what the fund owes grows more than what it owns.', left: 'If rates rise after the switch, the long bonds lose a lot. The fund is not worse off then, as its promises shrink too, but its members may be alarmed by the loss.', look: 'longer bonds to come closer to the promises', why: 'promises that react more strongly than the bonds' },
  { tell: '“Two bonds have the same price, yield and duration. One has more convexity. My banker says that this makes no difference, as duration tells all.”', advice: 'Prefer the bond with **more convexity**, as long as it does not cost more.', ground: 'Duration is only the **slope** of the price curve. After a large move in either direction, the bond with the stronger bend is worth more.', left: 'If yields hardly move, the advantage is next to nothing. And it holds only if the yields of both bonds move alike.', look: 'bond with more convexity at the same price', why: 'slope and bend, and a gain after a large move either way' },
  { tell: '“I hold a bond that the company may call. Yields have fallen a lot, but its price has hardly moved. My neighbour’s plain bond with the same coupon has gained 12%.”', advice: 'Do **not count on a further gain**, and compare its yield to call with other bonds.', ground: 'The **call price holds the market price down**. At low yields such a bond has negative convexity: it gains little from a fall and still loses from a rise.', left: 'If the bond is called, the money must be placed anew at the low rates of that day.', look: 'no further gain to be expected, and a look at the yield to call', why: 'call price as a lid, or negative convexity' },
  { tell: '“I own convertible bonds of a sound company. Its shares have doubled, and the bond now sells for the worth of its shares. A friend says I am still safe, since it is a bond.”', advice: 'Treat it **like the shares**. If you need safety, sell a part and buy plain bonds.', ground: 'The floor is the worth as a **plain bond, and it lies far below** the present price. Until the price reaches it, the bond falls along with the shares.', left: 'Whoever sells gives up a further rise. The company may also call soon, which ends the coupon.', look: 'convertible to be treated like the shares', why: 'floor of the plain bond far below the price' },
  { tell: '“Our company wants holders of its convertible bonds to take shares. The shares of one bond are worth just ₹ 10 more than the call price. Shall we call today?”', advice: '**Wait** until the shares are worth clearly more than the call price.', ground: 'Holders have some weeks to choose. If the share falls a little in this time, they **take the cash**, and the company must find it at once.', left: 'Waiting costs coupons, and the share may fall instead of rising. A bank could promise the cash for a fee.', look: 'a wider margin before the call', why: 'fall of the share within the period of the call, and cash to be paid' },
  { tell: '“We are a young firm and need money now, and again in three years if our first product sells. A lender offers a cheap loan if we add either a right to convert it or warrants.”', advice: 'Choose the **warrants**, with an end in about three years.', ground: 'If the product sells and the share rises, the holders **pay cash for new shares** just when it is needed. A conversion would only turn the loan into shares.', left: 'The loan has to be repaid even if warrants are used. If the share stays low, no cash comes in, and the first owners give up a part of a rise.', look: 'warrants that end when the second sum is needed', why: 'cash for new shares, while a conversion brings none' },
  { tell: '“I expect the share of a dairy to rise. A warrant on it costs a tenth of the share. So I will put all my savings into warrants and gain ten times as much.”', advice: 'Put in **only what you can lose**, and keep the rest in safe places or in the share itself.', ground: 'A warrant moves far more than the share **in both directions**. If the share is not above the exercise price on the last day, all the money is gone.', left: 'Even a rise may come too late, as the premium for time melts away until the last day.', look: 'only a small part of the money in warrants', why: 'gearing in both directions, up to a loss of all the money' },
];

function build(rng: Rng): DeskSheet {
  const paper = rng.pick(PAPERS);
  const four = rng.shuffle([...LETTERS]).slice(0, 4);
  const letter = (i: number) => 'abcd'.charAt(i);
  return {
    prompt: {
      text: `Four readers write to the magazine “${paper}”:\n${four.map((x, i) => `(${letter(i)}) ${x.tell}`).join('\n')}\n\nAnswer each letter in two or three sentences: what you advise, on what ground, and which risk is left.\n\nThen explain in a few sentences why duration is a measure of time and a measure of risk at once.`,
    },
    conventions: ['No figures have to be worked out.'],
    checkpoints: [],
    answer: [
      ...four.map((x, i) => ({ text: `**(${letter(i)})**\n- **Advice:** ${x.advice}\n- **Ground:** ${x.ground}\n- **Risk left:** ${x.left}` })),
      { text: '**Time and risk at once**\nDuration is the average wait for the payments of a bond, weighted by their present values. The longer the wait, the more often the yield works on the money, so a move of the yield changes the price by more. Divided by 1 + yield, the average wait says by how many per cent the price moves for one point. It is also the horizon at which a loss on the price and a gain on coupons placed again cancel out. So one figure tells how long the money is tied up, how strongly the price reacts, and for which day the bond is a safe choice.' },
    ],
    guide: [
      ...four.flatMap((x, i) => [step(0.5, `Letter (${letter(i)}): ${x.look}`), step(1, `Letter (${letter(i)}): ${x.why}; and a risk that is left`)]),
      step(1, 'Link: average wait, reaction of the price, and the horizon at which two risks cancel'),
    ],
    watch: [
      'Say first what the reader should do. The ground comes after it.',
      'Name the risk that stays even if your advice is followed.',
      'Life and duration are two things. So are the price and the floor of a convertible.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const used = LETTERS.filter((x) => s.prompt.text.includes(x.tell));
  return used.length === 4 && s.checkpoints.length === 0 && s.answer.length === 5 && s.guide.length === 9
    && used.every((x) => s.answer.some((a) => a.text.includes(x.advice) && a.text.includes(x.ground) && a.text.includes(x.left)) && s.guide.some((g) => g.text.endsWith(x.look)) && s.guide.some((g) => g.text.includes(x.why)));
}

export const theoryUnit = unitsFor('V22')(4, 'Four letters to a money magazine', 'Advice, its ground and the risk that is left in four letters on durations, convertible bonds and warrants', { build, verify });
