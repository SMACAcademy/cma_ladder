/** D01.d1 and D01.d2: theory. From data to a decision in one firm; digitising the records of one organisation. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { answers, dashed, halves, linesOf, low, numbered, ones } from './D01.kit';
import { step, unitsFor } from './kit';

const unitOf = unitsFor('D01');

// ---------------------------------------------------------------- d1

const STEPS = ['Collecting', 'Organising', 'Processing', 'Integrating', 'Reporting', 'Using'] as const;
type Step = (typeof STEPS)[number];
interface Firm { firm: string; what: string; acts: Record<Step, string>; data: string; info: string; know: string }
const FIRMS: Firm[] = [
  {
    firm: 'Saraswati Pharmacy', what: 'runs 14 medicine shops',
    acts: {
      Collecting: 'Each sale is recorded by scanning the pack',
      Organising: 'Sales are grouped by medicine and by shop',
      Processing: 'Sales recorded twice are removed, and missing batch numbers are filled in',
      Integrating: 'Shop sales are joined with the stock file of the warehouse in one store of data',
      Reporting: 'Each shop head gets a weekly page of medicines that may run out',
      Using: 'Extra stock is sent to four shops before the weekend',
    },
    data: 'the record of one pack sold at 10:42 a.m.', info: 'a list of medicines with less than three days of stock', know: 'cough syrups sell faster in the week after the first cold night',
  },
  {
    firm: 'Kailash Transport', what: 'carries goods with 60 trucks',
    acts: {
      Collecting: 'Drivers note fuel and distance after every trip',
      Organising: 'Trips are arranged by truck and by route',
      Processing: 'Distances typed in metres are changed to kilometres, and blank fuel entries are traced',
      Integrating: 'Trip notes are joined with the repair records of the workshop',
      Reporting: 'The transport head gets a chart of fuel for each 100 km by truck',
      Using: 'Three old trucks are taken off the hill route',
    },
    data: 'a driver’s note of 212 litres and 640 km', info: 'the fuel used for each 100 km by every truck', know: 'trucks more than nine years old lose power on steep roads',
  },
  {
    firm: 'Meenakshi Hotels', what: 'has five hotels',
    acts: {
      Collecting: 'Guests fill in a short form when they leave',
      Organising: 'Replies are grouped by hotel and by subject',
      Processing: 'Empty forms are taken out, and answers to the wrong question are moved',
      Integrating: 'The forms are joined with the bookings, so that each reply shows the kind of room',
      Reporting: 'The directors see one page with the three commonest complaints of each hotel',
      Using: 'Breakfast begins an hour earlier in two hotels',
    },
    data: 'one guest’s remark that breakfast began too late', info: 'the share of guests of each hotel who complain about breakfast', know: 'business guests leave early and miss a breakfast that begins at eight',
  },
  {
    firm: 'Dharani Seeds', what: 'sells seeds to farmers through 200 dealers',
    acts: {
      Collecting: 'Dealers report the bags sold each day by phone app',
      Organising: 'Sales are arranged by crop and by district',
      Processing: 'Reports sent twice are deleted, and crops spelt in two ways are given one name',
      Integrating: 'Sales are joined with rainfall figures for each district',
      Reporting: 'The sales head gets a map of sales against last year, with the rain beside it',
      Using: 'Seed that needs little water is moved to the dry districts',
    },
    data: 'a dealer’s report of 18 bags sold on 12 June', info: 'the sales of each district compared with last year', know: 'farmers turn to millets when the rain is late by two weeks',
  },
];
const FIT = ['It goes to the person who can act, early enough to act.', 'It puts the main point first, with a yardstick such as the plan or last year beside each figure.'];

function buildPath(rng: Rng): DeskSheet {
  const x = rng.pick(FIRMS);
  const shown = rng.shuffle(STEPS.map((s) => x.acts[s]));
  return {
    prompt: {
      text: `${x.firm} ${x.what}. These things are done there, listed in no order:\n${dashed(shown.map((a) => `${a}.`))}\n\n(a) Name the six steps that turn data into a decision, in order, and match each step with one of these activities. (3 marks)\n(b) Explain data, information and knowledge. Give an example of each that fits this firm. (3 marks)\n(c) State two features of a report that make it useful for a decision. (1 mark)`,
    },
    conventions: ['Take cleaning of data as part of the step called processing. No figures need be worked out.'],
    checkpoints: [],
    answer: [
      { text: '**(a) Six steps**', tables: [{ caption: `From data to a decision at ${x.firm}`, head: ['Step', 'Activity'], rows: STEPS.map((s, i) => [`${i + 1}. ${s}`, x.acts[s]]) }] },
      {
        text: `**(b) Data, information and knowledge**\n${numbered([
          `**Data** are facts as recorded, not yet put in order. Example: ${x.data}.`,
          `**Information** is data worked up so that it answers a question. Example: ${x.info}.`,
          `**Knowledge** is the understanding of why something happens, or what is likely. Example: ${x.know}.`,
        ])}\nData lead to information, information and experience lead to knowledge, and the decision rests on all three.`,
      },
      { text: `**(c) A useful report**\n${numbered(FIT)}` },
    ],
    guide: [
      ...halves(STEPS.map((s) => `Part (a): ${low(s)}, in its place, with the right activity`)),
      ...ones(['Part (b): data explained, with an example from the firm', 'Part (b): information explained, with an example that has been worked out', 'Part (b): knowledge explained, with an example that gives a reason or tells what is likely']),
      ...halves(['Part (c): first feature', 'Part (c): second feature']),
    ],
    watch: [
      'An example of information must be the result of some work on the data, such as a total, a rate or a list picked out.',
      'Do not end with the report. The last step is to act on it.',
      'Some texts process the data before they organise them. An answer in that order earns the marks too.',
      'Other examples and features earn the marks if they fit the firm.',
    ],
  };
}

function verifyPath(s: DeskSheet): boolean {
  const x = FIRMS.find((f) => s.prompt.text.startsWith(f.firm));
  if (x === undefined) return false;
  const shown = s.prompt.text.split('\n').filter((l) => l.startsWith('- ')).map((l) => l.slice(2, -1));
  const rows = s.answer[0]?.tables?.[0]?.rows ?? [];
  return rows.length === 6 && shown.length === 6 && rows.every((r, i) => r[0] === `${i + 1}. ${STEPS[i]}` && r[1] === x.acts[STEPS[i] as Step] && shown.includes(r[1])) && answers(s, [x.data, x.info, x.know]);
}

// ---------------------------------------------------------------- d2

const PHASES = ['Justification', 'Assessment', 'Planning', 'Digitisation activities', 'Care of the records', 'Evaluation'] as const;
type Phase = (typeof PHASES)[number];
interface House { house: string; what: string; reasons: [string, string, string, string]; does: Record<Phase, string>; risks: [string, string][] }
const HOUSES: House[] = [
  {
    house: 'Vindhya Bank', what: 'has 2 lakh loan files on paper in three stores',
    reasons: ['Officers in several branches can open the same file at the same time.', 'A file is found in seconds once it is indexed by name and loan number.', 'Copies kept elsewhere bring the files back after a fire or flood.', 'The rent of three stores can be saved.'],
    does: {
      Justification: 'compare the saving in rent and search time with the cost, and weigh the risks', Assessment: 'choose the live loans first, and leave out closed loans whose papers need not be kept much longer; list the scanners and staff needed', Planning: 'decide between own staff and an agency, fix the image quality and the dates', 'Digitisation activities': 'scan, check, correct, label with loan number and date, check a sample again, and store',
      'Care of the records': 'let only loan staff open the files, and keep back-ups', Evaluation: 'compare search time and cost with what was promised, and note lessons',
    },
    risks: [['Private details of borrowers may leak', 'limit and record access, and encrypt the files'], ['Blurred scans may be found only after the paper is gone', 'keep the paper until the second check is over']],
  },
  {
    house: 'The Malabar Museum', what: 'has 9,000 old letters and maps, some of which crumble when touched',
    reasons: ['The originals can rest, since readers use the copies.', 'Scholars in other towns can study the letters without travelling.', 'Large maps, which are hard to handle, become easy to use on a screen.', 'Copies survive if an original decays or is lost.'],
    does: {
      Justification: 'set out what scholars and the public gain, and whether a grant will cover the cost', Assessment: 'rank the letters by their condition and their value, and find out which cameras are safe for them', Planning: 'choose a method that does not harm the paper, fix the quality, the order of work and the dates', 'Digitisation activities': 'photograph, check, correct the colours, add title and date, check again, and store',
      'Care of the records': 'decide which copies the public may see, and change old file formats in time', Evaluation: 'ask scholars whether the copies serve them, and note lessons for the next collection',
    },
    risks: [['A fragile sheet may be damaged by handling', 'train the staff and use cameras in place of flat scanners'], ['Files may become unreadable as formats change', 'store them in a common format and convert them in time']],
  },
  {
    house: 'Sahyog Hospital', what: 'keeps the case papers of 30 years in a cellar',
    reasons: ['A doctor can see the history of a patient at once, also at night.', 'Two departments can use one case paper at the same time.', 'Papers are safe from water in the cellar once copies are kept elsewhere.', 'Case papers can be linked with the laboratory and billing systems.'],
    does: {
      Justification: 'weigh quicker treatment and safety against the cost, and see whether money and staff are at hand', Assessment: 'choose patients seen in recent years, and find out what scanners, storage and staff are needed', Planning: 'fix the order of work so that no paper is away when a doctor needs it, with quality and dates', 'Digitisation activities': 'scan, check, straighten, label with patient number, check a sample again, and store',
      'Care of the records': 'give access by duty, record who opens which paper, and keep back-ups', Evaluation: 'measure the time a doctor now waits for a paper, and compare it with the aim',
    },
    risks: [['A paper may be stored under the wrong patient', 'check the number against the name on every paper'], ['Private medical facts may be seen by outsiders', 'use passwords, rights by duty and encryption']],
  },
  {
    house: 'Konkan Port Office', what: 'has 40 years of drawings and contracts in 600 boxes',
    reasons: ['Engineers at the site can open a drawing without sending for a box.', 'Contracts can be searched by name and date after text recognition.', 'Space now filled with boxes can be used as an office.', 'Back-up copies protect the records from the damp sea air.'],
    does: {
      Justification: 'show what lost time and lost drawings cost today, and set the cost of the project against it', Assessment: 'pick drawings of works that still stand and contracts still in force; list wide scanners and staff', Planning: 'choose an agency or own staff, fix the sharpness needed for fine lines, and set the dates', 'Digitisation activities': 'scan, check, clean the image, add number and date, run text recognition, check again, and store',
      'Care of the records': 'let engineers see drawings and only the legal cell see contracts, and add new drawings as they come', Evaluation: 'compare the time taken to find a drawing before and after, and ask users what to improve',
    },
    risks: [['The agency may lose or mix up boxes', 'number each box and sign for it both ways'], ['The files may be hit by a cyber attack', 'keep a copy that is not connected to the network']],
  },
];

function buildDigital(rng: Rng): DeskSheet {
  const x = rng.pick(HOUSES);
  const reasons = rng.shuffle(x.reasons);
  return {
    prompt: {
      text: `${x.house} ${x.what}. It thinks of digitising them.\n\n(a) Give four reasons for digitising that fit this case. (2 marks)\n(b) Name the six phases of a digitisation project in order, and say what would be done in each phase here. (3 marks)\n(c) Point out two risks of the project, with a safeguard for each. (2 marks)`,
    },
    conventions: ['Write one or two lines for each point. No figures are needed.'],
    checkpoints: [],
    answer: [
      { text: `**(a) Reasons for digitising**\n${numbered(reasons)}` },
      { text: '**(b) Six phases**', tables: [{ caption: `The project of ${x.house.replace(/^The /, 'the ')}`, head: ['Phase', 'What is done'], rows: PHASES.map((p, i) => [`${i + 1}. ${p}`, x.does[p]]) }] },
      { text: `**(c) Risks and safeguards**\n${numbered(x.risks.map(([a, b]) => `${a}. Safeguard: ${b}.`))}` },
    ],
    guide: [
      ...halves(['first', 'second', 'third', 'fourth'].map((n) => `Part (a): ${n} reason, tied to the case`)),
      ...halves(PHASES.map((p) => `Part (b): ${low(p)}, in its place, with what is done`)),
      ...x.risks.map(([a]) => step(1, `Part (c): ${low(a)}, or another real risk, with a safeguard`)),
    ],
    watch: [
      'Tie each reason to the case. “It saves space” alone is weaker than naming the space that is saved.',
      'Choosing the records comes before planning the work, and care of the records comes after it.',
      'A risk without a safeguard earns half the mark.',
      'Other reasons, risks and safeguards earn the marks if they fit the case.',
    ],
  };
}

function verifyDigital(s: DeskSheet): boolean {
  const x = HOUSES.find((h) => s.prompt.text.startsWith(h.house));
  if (x === undefined) return false;
  const rows = s.answer[1]?.tables?.[0]?.rows ?? [];
  const given = linesOf(s.answer[0]?.text ?? '');
  return given.length === 4 && x.reasons.every((r) => given.includes(r)) && rows.length === 6 && rows.every((r, i) => r[0] === `${i + 1}. ${PHASES[i]}` && r[1] === x.does[PHASES[i] as Phase]) && answers(s, x.risks.map(([a, b]) => `${a}. Safeguard: ${b}.`));
}

export const pathUnit = unitOf(1, 'Theory: from data to a decision', 'Six steps matched with what a firm does, then data, information and knowledge with examples', { build: buildPath, verify: verifyPath });
export const digitalUnit = unitOf(2, 'Theory: digitising the records of an organisation', 'Four reasons, six phases, and two risks with safeguards', { build: buildDigital, verify: verifyDigital });
