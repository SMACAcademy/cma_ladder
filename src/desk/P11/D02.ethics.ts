/** D02.d1: theory. Five principles of data ethics, applied to the plan of one firm, with safeguards. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { answers, dashed, linesOf, low, numbered, ones } from './D01.kit';
import { step, unitsFor } from './kit';

const PRINCIPLES = ['Ownership', 'Transparency', 'Privacy', 'Intention', 'Outcomes'] as const;
type Principle = (typeof PRINCIPLES)[number];
const MEANS: Record<Principle, string> = {
  Ownership: 'Personal data belong to the person they describe, so permission is asked for first.',
  Transparency: 'People are told in plain words what is collected, how, and for what use.',
  Privacy: 'Personal data are kept from everybody who has no right to see them.',
  Intention: 'The aim is fair to the people concerned, and only what is needed is taken.',
  Outcomes: 'The effects are checked, so that no group is hurt even without meaning to.',
};
interface Plan { firm: string; plan: string; facts: Record<Principle, string>; safe: [string, string, string, string] }
const PLANS: Plan[] = [
  {
    firm: 'Godavari Finance', plan: 'wants to use the phone records of its borrowers to decide who gets the next loan',
    facts: {
      Ownership: 'The phone records will be taken from a partner firm, and no borrower has been asked.',
      Transparency: 'The website will say only that “data may be used to serve you better”.',
      Privacy: 'The records, with names and numbers, will lie in a folder that all 600 staff can open.',
      Intention: 'Borrowers in distress are to be found and offered loans at very high rates.',
      Outcomes: 'In a trial, people from villages were refused twice as often as others with the same income.',
    },
    safe: ['Give access only to staff who decide on loans', 'Encrypt the records', 'Replace names by numbers in the study', 'Delete records that are no longer needed'],
  },
  {
    firm: 'Aravalli Hospitals', plan: 'wants to use the records of its patients to sell health plans',
    facts: {
      Ownership: 'Patients gave their records for treatment, and nobody has asked them about any other use.',
      Transparency: 'The new use will be mentioned in small print on the last page of a form.',
      Privacy: 'Lists with names and illnesses will be sent by ordinary e-mail to an outside sales firm.',
      Intention: 'The sales staff are told to play on the fear of patients with grave illnesses.',
      Outcomes: 'In a trial, older patients were shown only the dearest plans, although nobody had planned this.',
    },
    safe: ['Send no names of illnesses to outsiders', 'Encrypt whatever has to be sent', 'Ask for a second proof of identity at log-in', 'Record who opens which file'],
  },
  {
    firm: 'Jhelum Retail', plan: 'wants to follow shoppers through its stores by the signals of their phones',
    facts: {
      Ownership: 'The signals will be recorded without asking the shoppers.',
      Transparency: 'There will be no sign at the door, as managers fear that shoppers would object.',
      Privacy: 'The paths, linked with names from the loyalty card, will be shown on a screen in the staff canteen.',
      Intention: 'The home addresses of shoppers will be stored too, “in case they are useful one day”.',
      Outcomes: 'In a trial, guards were sent after young people far more often than after others.',
    },
    safe: ['Store paths without names', 'Keep the records for a few weeks only', 'Do not collect the home addresses', 'Let only the team that plans the shop floor see the data'],
  },
  {
    firm: 'Brahmaputra Staffing', plan: 'wants a program to choose among job seekers for its client firms',
    facts: {
      Ownership: 'The program will read the social media pages of applicants, who have not agreed to this.',
      Transparency: 'Applicants will not be told that a program, and not a person, makes the first choice.',
      Privacy: 'Files of rejected applicants, with addresses and salaries, will be open to all client firms.',
      Intention: 'The program will mark people who once belonged to a trade union, so that they can be avoided.',
      Outcomes: 'In a trial, most women were turned down, because the program had learned from old choices.',
    },
    safe: ['Show clients only the applicants proposed to them', 'Delete the files of rejected applicants after a fixed time', 'Leave out addresses and salaries', 'Protect log-in with a second proof of identity'],
  },
];

function build(rng: Rng): DeskSheet {
  const x = rng.pick(PLANS);
  const facts = rng.shuffle(PRINCIPLES.map((p) => x.facts[p]));
  const safe = rng.shuffle(x.safe);
  return {
    prompt: {
      text: `${x.firm} ${x.plan}. The plan contains these points:\n${dashed(facts)}\n\n(a) Name the five principles of data ethics. Explain each in one line, and say which point of the plan breaks it. (5 marks)\n(b) Suggest four safeguards that would protect the data in this case. (2 marks)`,
    },
    conventions: ['Match each point with the principle that it breaks most clearly.', 'Answer from the side of ethics. No section of any Act need be quoted.'],
    checkpoints: [],
    answer: [
      { text: '**(a) Five principles**', tables: [{ caption: `Data ethics and the plan of ${x.firm}`, head: ['Principle', 'What it asks for', 'Point that breaks it'], rows: PRINCIPLES.map((p) => [p, MEANS[p], x.facts[p]]) }] },
      { text: `**(b) Safeguards**\n${numbered(safe.map((s) => `${s}.`))}\nSafeguards protect privacy. They do not cure a missing permission, a hidden use or an unfair aim, so the plan itself has to change first.` },
    ],
    guide: [
      ...ones(PRINCIPLES.map((p) => `Part (a): ${low(p)} explained, with the right point of the plan`)),
      ...['first', 'second', 'third', 'fourth'].map((n) => step(0.5, `Part (b): ${n} safeguard that fits the case`)),
    ],
    watch: [
      'Ownership asks whether there was permission. Transparency asks whether the use was made plain.',
      'Harm that nobody planned falls under outcomes. Harm that was planned falls under intention.',
      'Other safeguards earn the marks if they fit the data of this firm.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = PLANS.find((p) => s.prompt.text.startsWith(p.firm));
  if (x === undefined) return false;
  const rows = s.answer[0]?.tables?.[0]?.rows ?? [];
  const safe = linesOf(s.answer[1]?.text ?? '');
  return rows.length === 5 && rows.every((r, i) => r[0] === PRINCIPLES[i] && r[2] === x.facts[r[0] as Principle] && s.prompt.text.includes(`- ${r[2]}`)) && safe.length === 4 && x.safe.every((t) => safe.includes(`${t}.`)) && answers(s, Object.values(MEANS));
}

export const ethicsUnit = unitsFor('D02')(1, 'Theory: a plan tested by five principles of data ethics', 'The principles, the point of the plan that breaks each, and four safeguards', { build, verify });
