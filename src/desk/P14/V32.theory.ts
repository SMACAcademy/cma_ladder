/** V32.d4: a case without figures. A board doubts the pricing model: its assumptions against the facts; then its tests, its two lines, or the estimate of beta. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Case { firm: string; use: string; loan: string; news: string; seller: string }
const CASES: Case[] = [
  { firm: 'Vindhya Cement', use: 'the return that a new kiln must earn', loan: 'the bank asks the firm for four points more than the government pays on its bonds', news: 'the promoters know of a new quarry long before the public does', seller: 'when a large insurer sold its holding in March, the price fell by a tenth in a day' },
  { firm: 'Malhar Hotels', use: 'the return that a new hotel must earn', loan: 'small shareholders pay twice the rate of treasury bills if they borrow to buy shares', news: 'analysts in the city hear of bookings weeks before other investors', seller: 'one family fund sells so many shares at once that the price gives way each time' },
  { firm: 'Kaushal Tools', use: 'the lowest return that shareholders will accept', loan: 'nobody lends to the firm at the rate at which it can place its own idle cash', news: 'two brokers publish forecasts for its profit that lie far apart', seller: 'few shares change hands, and a single order often moves the price' },
  { firm: 'Swarna Seeds', use: 'the discount rate for a new laboratory', loan: 'brokers lend against shares at a rate far above that of a bank deposit', news: 'farm dealers see the demand for its seeds long before the stock exchange does', seller: 'a foreign fund left last year, and its orders alone pushed the price down' },
  { firm: 'Ekta Textiles', use: 'the cost of equity in its budget', loan: 'the firm borrows at a rate well above that of government securities', news: 'large investors meet the managers each month, while small ones wait for the yearly report', seller: 'the largest holder owns a third of the shares and moves the price whenever it trades' },
  { firm: 'Navrang Paints', use: 'the return asked of a new factory', loan: 'a private investor cannot get a loan at the rate that treasury bills pay', news: 'some investors plan for a week and others for their old age', seller: 'one pension fund is so large that brokers watch each of its orders' },
];
interface Part { ask: string; title: string; points: string[]; guide: string[] }

const first = (x: Case): Part => ({
  ask: '(a) Name the assumptions of the model that these facts touch, and explain why the model can still be of use. (4 marks)',
  title: '(a) Assumptions and facts',
  points: [
    `**One rate for all loans.** The model lets everyone lend and borrow at the risk-free rate. Here ${x.loan}. With a dearer loan, the capital market line has a bend, and investors no longer all hold the same mix of shares.`,
    `**The same expectations.** All investors are taken to see the same returns and risks over one period. Here ${x.news}. Each group then sees a market line of its own.`,
    `**Small investors and no costs.** Nobody is supposed to move a price, and trading is free. Here ${x.seller}. A price may then stay away from its fair level for a while.`,
    `**Why it can still be of use.** A model is judged by what it predicts and by what else is on offer. The main thought is sound: investors who spread their money are paid for market risk only. For ${x.use}, the model gives a figure that can be explained, checked and compared between projects. It should be read as an estimate with a margin.`,
  ],
  guide: ['one risk-free rate for lending and borrowing, with the fact from the case', 'the same expectations, with the fact from the case', 'small investors or no dealing costs, with the fact from the case', 'the use of the model as an estimate, in spite of its assumptions'],
});

const SECOND: Record<'tests' | 'lines' | 'beta', (x: Case) => Part> = {
  tests: () => ({
    ask: '(b) A director has read that tests refute the model. What have the tests found, and why is the verdict not final? (3 marks)',
    title: '(b) What tests have found',
    points: [
      '**A flatter line.** Shares with a high beta did return more over long periods, but by less than the model says. The line cut the axis above the risk-free rate. Shares with a low beta gave more than was asked of them.',
      '**Other things count.** Shares of small firms, and shares with a high book value for their price, gave more than beta explains. Later models therefore add such factors.',
      '**The market cannot be observed.** The market portfolio of the model holds all risky assets, and tests use an index of shares. So each test is one of the index as well. And past averages may differ from what investors had expected.',
    ],
    guide: ['line flatter than in the model, with an intercept above the risk-free rate', 'size or value effects beside beta', 'market portfolio not observable, or past returns in place of expected ones'],
  }),
  lines: (x) => ({
    ask: '(b) The finance manager wants to read the required return off the capital market line, with the standard deviation of the share. Explain why this is wrong, and which line is right. (3 marks)',
    title: '(b) The right line',
    points: [
      '**What the capital market line shows.** It holds only mixes of the market portfolio with the risk-free security. In such mixes all risk is market risk, so return can follow the standard deviation.',
      `**Why it does not fit one share.** The standard deviation of a single share such as ${x.firm} also holds its own risk. An investor can spread this away and is not paid for it. Read off this line, the required return would come out too high, and sound projects would be turned down.`,
      '**The right line.** The security market line has beta across, and beta measures market risk only. Every fairly priced security lies on it, efficient or not. The required return is the risk-free rate + beta × the market premium.',
    ],
    guide: ['capital market line for efficient mixes only', 'own risk of a single share not rewarded, so the figure would be too high', 'security market line with beta, valid for any security'],
  }),
  beta: () => ({
    ask: '(b) Two advisers give the share a beta of 0.8 and of 1.3. How can both be the result of careful work, and what should the board do? (3 marks)',
    title: '(b) Two betas for one share',
    points: [
      '**Different choices.** Beta is estimated from past returns. The length of the period, the step (days, weeks or months) and the index all change it. None of these choices is right by rule.',
      '**Errors and change.** Each estimate has an error, which is large for a single share. And the true beta itself changes when the firm changes its trade or its debt. Old returns show the old firm.',
      '**What to do.** Look at the betas of listed firms in the same trade, as errors partly cancel out in an average. Then work with a range. If the project is sound at both betas, the doubt does not matter. If not, the board has to know that the decision hangs on this figure.',
    ],
    guide: ['choice of period, step or index', 'error of the estimate, or a change in the firm', 'firms of the same trade, and a decision tested at both figures'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const [a, b] = [first(x), SECOND[rng.pick(['tests', 'lines', 'beta'] as const)](x)];
  const list = (p: Part) => ({ text: [`**${p.title}**`, ...p.points.map((t, i) => `${i + 1}. ${t}`)].join('\n') });
  return {
    prompt: {
      text: `The board of ${x.firm} wants to use the capital asset pricing model for ${x.use}. An older director is against it: “This model describes a world that does not exist.” The director points to three facts: ${x.loan}; ${x.news}; and ${x.seller}.\n\n${a.ask}\n${b.ask}`,
    },
    conventions: ['Give each point two or three sentences and link it to the case. No figures are needed.'],
    checkpoints: [],
    answer: [list(a), list(b)],
    guide: [...a.guide.map((g) => step(1, `Part (a): ${g}`)), ...b.guide.map((g) => step(1, `Part (b): ${g}`))],
    watch: [
      'Do not list all assumptions. Take those that the three facts touch.',
      'Say what goes wrong if an assumption fails, and not only that it fails.',
      'Keep beta and standard deviation apart in every sentence.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((v) => s.prompt.text.includes(`board of ${v.firm} `));
  const text = s.answer.map((p) => p.text).join('\n');
  const points = text.split('\n').filter((l) => /^\d\. /.test(l));
  return x !== undefined && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && [x.loan, x.news, x.seller, x.use].every((y) => text.includes(y));
}

export const theoryUnit = unitsFor('V32')(4, 'Case: a model of a world that does not exist', 'Assumptions against facts; then what tests have found, the right market line, or two betas for one share', { build, verify });
