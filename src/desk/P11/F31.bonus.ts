/** F31.d3: a cash dividend, a bonus issue and a split compared by their effect on funds, shares and price. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, paise, pickCompany, rupeeCheck, statement, unitCheck, whole } from './F16.kit';
import { agrees, figure, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('F31');
const FACE = 10;
const L = 100_000;

function build(rng: Rng): DeskSheet | null {
  const firm = pickCompany(rng);
  const shares = rng.step(2, 10, 1) * L;
  const [a, o] = rng.pick([[1, 2], [1, 3], [1, 4], [1, 5], [2, 3], [2, 5], [3, 5]] as const);
  const to = rng.pick([2, 5] as const);
  const capital = shares * FACE;
  const premium = Math.round((capital * rng.pick([0.1, 0.2, 0.3])) / 10_000) * 10_000;
  const free = Math.round((capital * rng.pick([1.2, 1.5, 1.8, 2, 2.4])) / 10_000) * 10_000;
  const d = rng.int(2, 6);
  const price = rng.step(120, 600, 10);
  const bonus = (shares * a) / o;
  const [afterCash, afterBonus, afterSplit] = [price - d, (price * o) / (a + o), (price * to) / FACE];
  if (!whole(bonus, afterBonus, afterSplit) || bonus * FACE > 0.8 * free) return null;
  const moved = bonus * FACE;
  const paid = shares * d;
  const many = (shares * FACE) / to;
  const total = capital + premium + free;
  const heads = ['Now', 'Dividend', 'Bonus issue', 'Split'];

  return {
    prompt: {
      text: `The board of ${firm} wants to do something for its shareholders. The table shows the shareholders’ funds. A share sells at ${paise(price)}. Three proposals are on the table:\n- Proposal 1: a cash dividend of ${paise(d)} a share.\n- Proposal 2: a bonus issue of ${a} new share${a === 1 ? '' : 's'} for every ${o} held, out of free reserves.\n- Proposal 3: a split of each share of ₹ ${FACE} into shares of ₹ ${to}.\n\n(a) Show the shareholders’ funds and the number of shares after each proposal.\n(b) What should a share sell at after each proposal, if nothing else changes?\n(c) A holder has ${num(100 * o)} shares. Show that none of the proposals makes the holder richer by itself.\n(d) In three or four sentences, say why boards still make bonus issues and splits, and what company law asks of a bonus issue.`,
      tables: [
        {
          head: ['Shareholders’ funds', 'Amount'],
          rows: [
            [`Equity shares of ₹ ${FACE} each, fully paid`, inr(capital)],
            ['Securities premium', inr(premium)],
            ['Free reserves', inr(free)],
          ],
        },
      ],
    },
    conventions: ['Leave taxes and costs out.', 'Take each proposal by itself.', 'The Companies Act, 2013 applies as it stood in December 2026.'],
    checkpoints: [
      rupeeCheck('cash', 'Free reserves after the dividend', free - paid, 'The dividend is paid on every share.'),
      rupeeCheck('capital', 'Share capital after the bonus issue', capital + moved, 'The new shares are issued at face value.'),
      rupeeCheck('left', 'Free reserves after the bonus issue', free - moved, 'What share capital gains, the reserves lose.', (own) => free - ((own.capital ?? 0) - capital)),
      unitCheck('many', 'Number of shares after the split', many, `How many shares of ₹ ${to} come out of one of ₹ ${FACE}?`),
      rupeeCheck('price', 'Price of a share after the bonus issue', afterBonus, `${o} old shares become ${o + a}.`, undefined, 0.4),
      rupeeCheck('split', 'Price of a share after the split', afterSplit, 'The worth of the company is spread over more shares.', (own) => (shares * price) / (own.many ?? 1), 0.4),
    ],
    answer: [
      {
        text: `**(a) Shareholders’ funds**\nDividend: ${num(shares)} × ${paise(d)} = ${inr(paid)}. Bonus shares: ${num(shares)} × ${a} ÷ ${o} = ${num(bonus)}, at ₹ ${FACE} each = ${inr(moved)}.`,
        tables: [
          statement('Shareholders’ funds after each proposal (₹)', heads, [
            ['Share capital', capital, capital, capital + moved, capital],
            ['Securities premium', premium, premium, premium, premium],
            ['Free reserves', free, free - paid, free - moved, free],
            ['**Total funds**', total, total - paid, total, total],
            ['Number of shares', shares, shares, shares + bonus, many],
            ['Face value of a share', FACE, FACE, FACE, to],
          ]),
        ],
      },
      { text: `**(b) Price of a share**\n- After the dividend: ${paise(price)} − ${paise(d)} = **${inr(afterCash)}**.\n- After the bonus issue: ${paise(price)} × ${o} ÷ ${o + a} = **${inr(afterBonus)}**.\n- After the split: ${paise(price)} × ${to} ÷ ${FACE} = **${inr(afterSplit)}**.` },
      {
        text: `**(c) A holder of ${num(100 * o)} shares**`,
        tables: [
          statement('Worth of the holding (₹)', heads, [
            ['Shares held (number)', 100 * o, 100 * o, 100 * (o + a), (100 * o * FACE) / to],
            ['Price of a share', price, afterCash, afterBonus, afterSplit],
            ['Worth of the shares', 100 * o * price, 100 * o * afterCash, 100 * o * price, 100 * o * price],
            ['Cash received', 0, 100 * o * d, 0, 0],
            ['**Total**', 100 * o * price, 100 * o * price, 100 * o * price, 100 * o * price],
          ]),
        ],
      },
      {
        text: `**(d) Why boards do it, and the law**\n- A lower price makes the share easier to buy and sell for small investors.\n- A bonus issue is a signal. The board expects to pay dividends on more shares in later years.\n- Neither step uses cash, so the money stays in the company for its projects.\n- By law bonus shares may come out of free reserves, securities premium or the capital redemption reserve, and not out of a revaluation reserve. The articles must allow the issue, and the shareholders must approve it in a general meeting. Bonus shares may not be given in place of a dividend.`,
      },
    ],
    guide: [
      step(1, `Dividend of ${inr(paid)} taken off free reserves, which leaves ${inr(free - paid)}`),
      step(1, `Bonus shares of ${inr(moved)} added to capital, which becomes ${inr(capital + moved)}`),
      step(1, `Free reserves of ${inr(free - moved)} after the bonus issue, with total funds unchanged`),
      step(1, `Split: ${num(many)} shares of ₹ ${to}, with capital and reserves unchanged`),
      step(1, `Prices of ${inr(afterCash)}, ${inr(afterBonus)} and ${inr(afterSplit)}`),
      step(1, `Holding worth ${inr(100 * o * price)} in every case, with the cash dividend counted`),
      step(1, 'Two reasons for such steps, and the main legal points on a bonus issue'),
    ],
    watch: [
      'Move the bonus shares at face value, and not at the market price.',
      'A split changes neither capital nor reserves. Say so in words.',
      'Count the cash of the dividend in part (c), or the holder seems to have lost.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [capital, free] = [figure(s, `Equity shares of ₹ ${FACE} each, fully paid`, 1), figure(s, 'Free reserves', 1)];
  const [p, d, a, o, to] = [g(/sells at ₹ (\d+)/), g(/dividend of ₹ (\d+)/), g(/issue of (\d) new/), g(/every (\d) held/), g(/into shares of ₹ (\d)/)];
  return agrees(s, {
    cash: free - (capital / FACE) * d,
    capital: (capital * (a + o)) / o,
    left: free - (capital * a) / o,
    many: capital / to,
    price: p / (1 + a / o),
    split: (p * to) / FACE,
  });
}

export const bonusUnit = unitOf(3, 'Dividend, bonus issue or split?', 'Funds, number of shares and price after each step, and what it does for a holder', { build, verify });
