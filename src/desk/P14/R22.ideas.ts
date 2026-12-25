/** R22.d3: a case without sums. Three plans of a company with ledgers and tokens are judged: does the technique solve the problem? Then blockchain in plain words, kinds of digital assets, or decentralised finance. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Plan { say: string; fits: boolean; why: string }
const SHARED: Plan[] = [
  { say: 'Our exports pass through a carrier, two banks and customs. Each keeps its own papers, and payment waits until all agree. We want one shared ledger with a smart contract that pays on delivery.', fits: true, why: 'Several parties have no common keeper, and the waiting comes from comparing papers. The report of the delivery must be reliable, as the program believes it.' },
  { say: 'We and four rivals want to record the way of our goods from the farm to the shop together, so that a bad batch is found within hours. None of us would leave the record to another.', fits: true, why: 'Rivals share a record that none of them can alter alone. Tests of the goods must still be done with care, as a false entry stays false.' },
  { say: 'We want to issue a bond as tokens, so that interest is paid by program and buyer and seller settle at the same moment.', fits: true, why: 'Payment and delivery happen together, and the register keeps itself. The bond remains a debt under the rules on securities, and its interest still follows the risk of the company.' },
];
const ALONE: Plan[] = [
  { say: 'We want to move our stock list to a public blockchain, because the storekeeper sometimes makes mistakes when counting.', fits: false, why: 'The mistake is made in counting and would be recorded for ever. One company with one keeper needs a good database and better counting. Rivals could read a public ledger as well.' },
  { say: 'We want to keep the files of our employees on a public blockchain, as nobody can delete them there.', fits: false, why: 'This is just what speaks against it. Personal data must be protected from strangers, and it must be possible to correct and delete it.' },
  { say: 'We want our own coin for the canteen, which 300 employees use, with a ledger on ten computers.', fits: false, why: 'All trust the company as keeper, so a card with a balance does the same for less. A coin would only add cost and questions of tax and law.' },
];
const CASH: Plan[] = [
  { say: 'We want to put the cash for the next wages into a crypto coin for a month, since its price rose in the spring.', fits: false, why: 'Money for wages must be safe and at hand. A coin can lose a large part of its price in weeks, and a past rise promises nothing.' },
  { say: 'We want to sell tokens on our warehouse. Each gives a right to a part of the net rent. Lawyers write the terms first.', fits: true, why: 'A token can split a large asset into small parts that change hands easily. The right in the contract makes its worth, so it is sound to begin with the terms and the rules on securities.' },
  { say: 'We want to lend our spare money on a platform run by programs. It pays 14%, and nobody knows who stands behind it.', fits: false, why: 'A high rate is the price of a risk. Here a mistake in the program, a run or a fraud would hit us, and there is no one to hold to account and no insurance.' },
];
interface Part { ask: string; title: string; points: string[]; guide: string[] }
const SECOND: Part[] = [
  {
    ask: '(b) A director asks: “What is a blockchain, and why can nobody forge it?” Answer in four points without technical words. (4 marks)',
    title: '(b) Blockchain in plain words',
    points: ['**A book with many copies.** Many computers keep the same record. Whoever changes one copy stands against all others.', '**Pages that are tied together.** Each block carries a fingerprint of the one before. A change in an old block breaks all later fingerprints.', '**A rule for new pages.** The network agrees on each new block, by a costly puzzle (proof of work) or by a pledge of coins (proof of stake). So cheating is dear.', '**What it cannot do.** It does not test whether an entry is true, and it is slower than a common database.'],
    guide: ['Many copies of one record', 'Blocks tied by fingerprints', 'Agreement by puzzle or pledge', 'No proof of truth, and slower'],
  },
  {
    ask: '(b) Explain to the board the difference between a crypto coin without backing, a stablecoin, a non-fungible token and the digital rupee. (4 marks)',
    title: '(b) Four digital things',
    points: ['**Crypto coin without backing.** Nobody owes anything on it. The market alone makes its price, which swings widely.', '**Stablecoin.** A firm promises to keep its worth equal to a currency or a good. The promise is as good as the reserve behind it.', '**Non-fungible token.** Each one is unique and stands for one thing, such as one picture. What the holder may do depends on the terms.', '**Digital rupee.** The Reserve Bank issues and owes it. It is legal tender, always worth one rupee, and no virtual digital asset for tax.'],
    guide: ['Coin: no debtor, price from the market', 'Stablecoin: promise and reserve', 'Non-fungible token: unique', 'Digital rupee: owed by the Reserve Bank, legal tender'],
  },
  {
    ask: '(b) What is decentralised finance? Describe how a loan works there, and name two dangers. (4 marks)',
    title: '(b) Decentralised finance',
    points: ['**What it is.** Smart contracts on a blockchain do what banks and exchanges do elsewhere: lending, exchanging, paying interest.', '**A loan.** The borrower locks up coins worth more than the loan. If they fall below a fixed line, the program sells them at once.', '**First danger: the program.** A mistake in it can empty the platform within minutes, and no insurance pays.', '**Second danger: forced sales.** When prices fall, many programs sell together and push them down further. False data from outside can also set off a sale.'],
    guide: ['Programs in place of banks and exchanges', 'Pledge worth more than the loan, sold by the program', 'Mistakes in the program, no insurance', 'Forced sales or false data'],
  },
];
const FIRMS = ['Shyamala Dairies', 'Pragati Foods', 'Mandovi Exports', 'Kosi Agro Products', 'Aravali Creameries'] as const;

function build(rng: Rng): DeskSheet {
  const firm = rng.pick(FIRMS);
  const plans = rng.shuffle([rng.pick(SHARED), rng.pick(ALONE), rng.pick(CASH)]);
  const second = rng.pick(SECOND);
  return {
    prompt: { text: `The heads of department of ${firm} have each sent a plan to the cost accountant:\n${plans.map((c) => `- ${c.say}`).join('\n')}\n\n(a) Say for each plan whether it fits its purpose, and why. (3 marks)\n${second.ask}` },
    conventions: ['Go by the state of December 2026.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) Three plans**', ...plans.map((c, i) => `${i + 1}. **${c.fits ? 'It fits' : 'It does not fit'}.** ${c.why}`)].join('\n') },
      { text: [`**${second.title}**`, ...second.points.map((p, i) => `${i + 1}. ${p}`)].join('\n') },
    ],
    guide: [...plans.map((c, i) => step(1, `Part (a), plan ${i + 1}: ${c.fits ? 'fits' : 'does not fit'}, with the reason`)), ...second.guide.map((g) => step(1, `Part (b): ${g}`))],
    watch: [
      'Start with the problem. Ask who does not trust whom.',
      'A ledger keeps entries safe. It does not make them true.',
      'A new form does not change the risk of what lies in it.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const all = [SHARED, ALONE, CASH];
  const asked = s.prompt.text.split('\n').filter((l) => l.startsWith('- ')).map((l) => l.slice(2));
  const points = s.answer.flatMap((p) => p.text.split('\n')).filter((l) => /^\d\. /.test(l));
  const right = asked.every((t, i) => { const c = all.flat().find((x) => x.say === t); return c !== undefined && points[i] === `${i + 1}. **${c.fits ? 'It fits' : 'It does not fit'}.** ${c.why}`; });
  return right && asked.length === 3 && points.length === 7 && s.guide.length === 7 && s.checkpoints.length === 0 && all.every((g) => g.filter((c) => asked.includes(c.say)).length === 1);
}

export const ideasUnit = unitsFor('R22')(3, 'Case: three plans with ledgers and tokens', 'Does the technique solve the problem? Three plans judged, then blockchain in plain words, four digital things, or decentralised finance', { build, verify });
