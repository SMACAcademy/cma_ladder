/** D09.d2: theory. XML and XBRL, the kind of cloud for one firm, and AI with the ways in which machines learn. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { answers, halves, numbered } from './D01.kit';
import { step, unitsFor } from './kit';

interface Case { firm: string; need: string; kind: string; why: string; ways: [string, string, string] }
const CASES: Case[] = [
  { firm: 'A private hospital', need: 'must keep patient files in its own hands, and needs great computing power for one week of research a year', kind: 'A hybrid cloud', why: 'Patient files stay on its own machines. The research, on data without names, runs on shared machines for one week and is paid by use.', ways: ['learn from X-ray pictures that doctors have marked as “ill” or “healthy”', 'form groups of patients with like courses of illness, without names given beforehand', 'find the best order of operations by trying out plans and being rewarded for short waits'] },
  { firm: 'A new web shop', need: 'has no secret data beyond its customer list, little money, and sales that swing strongly with the festivals', kind: 'A public cloud', why: 'It need not buy servers. It takes more capacity before the festivals, gives it back afterwards, and pays for what it uses.', ways: ['learn from past orders marked “sent back” or “kept”', 'form groups of customers with like habits, without names given beforehand', 'find out which offer to show first by trying, with each purchase as a reward'] },
  { firm: 'A defence supplier', need: 'has a steady load all year, and contracts that forbid it to share machines with others', kind: 'A private cloud', why: 'It has the machines to itself, so it meets its contracts. As the load is steady, little capacity lies idle.', ways: ['learn from pictures of parts marked “sound” or “cracked”', 'pick out readings of a machine that are unlike all others, without examples of faults', 'teach a robot arm to grip, with a reward for each part placed well'] },
];
const XML = '**XML** stores and exchanges data with tags that say what each piece means. People and machines can both read it.';
const XBRL = '**XBRL** is built on XML and made for business reports. Each figure carries a tag with a fixed meaning, a period and a unit.';
const GAINS = ['Figures are entered once and used for many reports, which means fewer slips and lower cost.', 'Programs can compare the reports of many companies, so banks and others decide faster.'] as const;
const PROOF = 'The tag says what a figure means. It does not prove that the figure is true.';
const CLOUDS = [['Private cloud', 'One organisation has it to itself'], ['Public cloud', 'Many customers share the machines over the internet, and pay by use'], ['Hybrid cloud', 'Private and public cloud work together']] as const;
const NEST = '**Artificial intelligence** is the widest field. **Machine learning**, in which programs learn from data, is a part of it. **Deep learning**, with neural networks of many layers, is a part of machine learning.';
const WAYS = ['Supervised learning, from examples with answers', 'Unsupervised learning, without answers', 'Reinforcement learning, by reward'] as const;

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  return {
    prompt: { text: `${x.firm} ${x.need}.\n\n(a) What are XML and XBRL? Name two benefits of XBRL. Does an XBRL tag prove that a figure is true? (2.5 marks)\n(b) Explain the three kinds of cloud, and advise the firm. (2.5 marks)\n(c) How are artificial intelligence, machine learning and deep learning related? Give one use for each of supervised, unsupervised and reinforcement learning in this firm. (2 marks)` },
    conventions: ['Make reasonable assumptions about the firm. No calculation is needed.'],
    checkpoints: [],
    answer: [
      { text: `**(a) XML and XBRL**\n${XML}\n${XBRL}\nBenefits:\n${numbered(GAINS)}\n${PROOF}` },
      { text: '**(b) Three kinds of cloud**', tables: [{ caption: 'Who uses the machines?', head: ['Kind', 'Idea'], rows: CLOUDS.map((c) => [...c]) }] },
      { text: `Advice: **${x.kind.toLowerCase()}**. ${x.why}` },
      { text: `**(c) AI, and how machines learn**\n${NEST}\nUses in this firm:\n${numbered(WAYS.map((w, i) => `${w}: ${x.ways[i as 0]}.`))}` },
    ],
    guide: [
      ...halves(['Part (a): XML as data with tags', 'Part (a): XBRL as XML for business reports', 'Part (a): the first benefit', 'Part (a): the second benefit', 'Part (a): a tag gives meaning, not proof']),
      ...halves(CLOUDS.map(([k]) => `Part (b): ${k.toLowerCase()} explained`)),
      step(1, `Part (b): ${x.kind.toLowerCase()} advised, with a reason from the case`),
      ...halves(['Part (c): the three fields, one inside the other', ...WAYS.map((w) => `Part (c): a use of ${w.split(',')[0]?.toLowerCase()}`)]),
    ],
    watch: [
      'A private cloud need not stand in the firm’s own building. What counts is that one organisation has it to itself.',
      '“Supervised” refers to the answers in the examples, not to a person who watches the computer.',
      'Another kind of cloud can earn the marks if your reason answers the needs of the firm.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((c) => s.prompt.text.startsWith(`${c.firm} ${c.need}.`));
  return x !== undefined && answers(s, [XML, XBRL, ...GAINS, PROOF, NEST, `**${x.kind.toLowerCase()}**. ${x.why}`, ...x.ways]) && s.answer[1]?.tables?.[0]?.rows.length === 3;
}

export const technologyUnit = unitsFor('D09')(2, 'Theory: XBRL, the right cloud, and machines that learn', 'XML and XBRL, three kinds of cloud with advice for one firm, and AI with three ways of learning', { build, verify });
