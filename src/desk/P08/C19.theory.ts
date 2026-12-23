/** C19.d5: theory. Terms of a contract, and how the costing convention for profit differs from the accounting standard. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { pickBuilder, pickWork, unitOf } from './C19.shared';
import { step } from './kit';

interface Term {
  name: string;
  /** Text with the contractor's name in it. */
  point: (firm: string) => string;
  guide: string;
}

const TERMS: Term[] = [
  {
    name: 'retention money',
    point: (f) => `**Retention money.** The contractee pays only a part of each certificate, say 80%, and holds back the rest. It is cover against defects. ${f} receives it when the agreed time after completion has passed without trouble.`,
    guide: 'Retention money: part of the work certified held back by the contractee as cover against defects',
  },
  {
    name: 'an escalation clause',
    point: (f) => `**Escalation clause.** The clause lets the agreed price change if material prices or wage rates move beyond a set limit. It protects ${f} from a rise that nobody could foresee, and the contractee from a price padded for fear of one.`,
    guide: 'Escalation clause: the agreed price changes if input prices move beyond a limit, which protects both sides',
  },
  {
    name: 'a cost-plus contract',
    point: (f) => `**Cost-plus contract.** The price is the allowed cost of the work with an agreed profit on top. It suits work whose cost cannot be estimated. ${f} is safe from a loss, but has little reason to save, so the contractee keeps the right to check the costs.`,
    guide: 'Cost-plus contract: price is allowed cost and an agreed profit, for work whose cost cannot be estimated',
  },
  {
    name: 'work certified and work uncertified',
    point: (f) => `**Work certified and uncertified.** An architect or surveyor certifies the part of the work that is approved, and it is valued at contract price. Work that ${f} has done since the last certificate is uncertified. It is valued at cost.`,
    guide: 'Work certified is approved by an expert and valued at contract price; uncertified work is valued at cost',
  },
  {
    name: 'notional profit',
    point: (f) => `**Notional profit.** It is the value of work certified and the cost of work uncertified, less the cost of all work to date. ${f} finds it for a contract that is still going on, and takes only a part of it, because the rest may yet be lost.`,
    guide: 'Notional profit: work certified and uncertified less cost to date, of which only a part is taken',
  },
];

function build(rng: Rng): DeskSheet {
  const firm = pickBuilder(rng);
  const chosen = rng.shuffle(TERMS).slice(0, 3);
  const names = chosen.map((t) => t.name);
  return {
    prompt: {
      text: `${firm} has a two-year contract for ${pickWork(rng)}. At the end of the first year 60% of the work has been certified, and the contract shows a profit so far.\n\n(a) Explain, as they affect this contractor: (i) ${names[0]}, (ii) ${names[1]} and (iii) ${names[2]}. (3 marks)\n(b) The cost accountant takes two-thirds of the notional profit, reduced for cash not received. The auditor says that the published accounts must follow the accounting standard on construction contracts. State four ways in which the standard differs from this costing convention. (4 marks)`,
    },
    conventions: ['Give each point two or three sentences. No figures are needed.', 'The contractor follows Accounting Standards, not Ind AS, so the standard is AS 7.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) Terms**', ...chosen.map((t, i) => `${i + 1}. ${t.point(firm)}`)].join('\n') },
      {
        text: [
          '**(b) How the accounting standard differs from the costing convention**',
          '1. **How much profit is taken.** The convention takes a fixed fraction, one-third or two-thirds, once the work passes one-fourth or one-half. The standard has no such fractions. It takes revenue and cost in step with the stage of completion, so profit grows evenly with the work.',
          '2. **Cash received.** The convention cuts the profit by the share of the certificates that is still unpaid. The standard makes no such cut, because payments and advances often do not match the work done. Money held back is shown as an amount due.',
          '3. **When profit may be taken.** The convention looks only at how much has been certified. The standard asks whether the outcome can be estimated reliably. Until it can, revenue is shown only up to the cost that is likely to be recovered, and no profit is taken.',
          '4. **Losses.** The convention charges the loss on the work done to date. The standard looks at the whole contract: if total cost is expected to exceed total revenue, the whole expected loss is charged at once, even on work that has not begun.',
        ].join('\n'),
      },
    ],
    guide: [
      ...chosen.map((t) => step(1, `Part (a): ${t.guide.charAt(0).toLowerCase()}${t.guide.slice(1)}`)),
      step(1, 'Part (b): profit follows the stage of completion, in place of fixed fractions'),
      step(1, 'Part (b): no cut for cash not received, since payments do not measure work'),
      step(1, 'Part (b): profit only when the outcome can be estimated reliably; until then revenue up to recoverable cost'),
      step(1, 'Part (b): the whole expected loss on the contract is charged at once'),
    ],
    watch: [
      'In a costing problem, use the convention unless the question asks for the standard. In part (b) write about both sides of each difference.',
      'A definition alone is half an answer. Say what the term does for the contractor or the contractee.',
      'A company that follows Ind AS uses Ind AS 115 in place of AS 7. One line on this shows that you know the present position.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const points = s.answer.map((p) => p.text).join('\n').split('\n').filter((l) => /^\d\. /.test(l));
  const asked = TERMS.filter((t) => s.prompt.text.includes(`) ${t.name}`));
  return (
    s.checkpoints.length === 0 &&
    points.length === 7 &&
    new Set(points).size === 7 &&
    s.guide.length === 7 &&
    s.guide.every((g) => g.marks === 1) &&
    asked.length === 3 &&
    asked.every((t) => points.some((p) => p.toLowerCase().includes(`**${t.name.replace(/^an? /, '').replace('certified and work', 'certified and')}`)))
  );
}

export const theoryUnit = unitOf(5, 'Theory: contract terms, and the convention against the standard', 'Seven separate points in two parts, with reasons', { build, verify });
