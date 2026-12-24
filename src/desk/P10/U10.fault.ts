/** U10.d3: an auditor breaks section 144 and is convicted: the highest fine, prison, refund and damages, and who answers for what. */
import type { Rng } from '@/generators/rng';
import { FINE } from '@/generators/U/U10.answer';
import { LAKH, rupees } from '@/generators/U/U08.shared';
import type { DeskSheet } from '../types';
import { point, sheet, theoryUnit, type Part } from './U01.kit';
import { FIRMS, LAW } from './U08.kit';

const SERVICES = ['kept the books of the company', 'acted as internal auditor of the company', 'gave the company investment advice', 'designed the financial information system of the company'] as const;

function partners(): Part {
  return {
    ask: 'Suppose the auditor were a firm, and it were proved that one partner had acted in a fraudulent way, while the others knew nothing. Who pays, and who can go to prison?',
    title: 'Partner and firm',
    points: [point('Money', 'the partner concerned and the firm are liable jointly and severally.', 'money: partner and firm together'), point('Prison', 'only the partner who took part can be sent to prison.', 'prison: only the partner who took part')],
  };
}
function classAction(rng: Rng): Part {
  const n = rng.pick([600, 900, 1400, 1800, 2600, 3500]);
  const five = n / 20;
  const need = Math.min(100, five);
  return {
    ask: `The company has ${n.toLocaleString('en-IN')} members. Some of them want to claim damages by a class action. How many have to join, if they rely on their number, and where do they apply?`,
    title: 'Class action',
    points: [point('Number', `100 members or 5% of them, whichever is less: 5% of ${n.toLocaleString('en-IN')} = ${five}, so ${need} members.`, `${need} members`), point('Place', 'the National Company Law Tribunal, under section 245.', 'Tribunal, section 245')],
  };
}
const MISFEASANCE: Part = {
  ask: 'What is misfeasance, and when can an auditor be called to account for it under section 340?',
  title: 'Misfeasance',
  points: [point('Meaning', 'a breach of duty or trust towards the company through which it loses money or property.', 'breach of duty or trust that costs the company money'), point('When', 'in the winding up of the company. The Tribunal can order repayment or a contribution to the assets.', 'in the winding up, by order of the Tribunal')],
};

function build(rng: Rng): DeskSheet {
  const wilful = rng.bool();
  const pay = rng.pick(wilful ? [150, 200, 240, 280, 350, 400, 500] : [75, 90, 110, 140, 180, 220]) * 1000;
  const loss = rng.pick([4, 6, 9, 14, 22]) * LAKH;
  const rule = wilful ? FINE.wilful : FINE.plain;
  const times = rule.times * pay;
  const least = wilful ? 50_000 : 25_000;
  return sheet({
    story: `The auditor of ${rng.pick(FIRMS)} ${rng.pick(SERVICES)} during the term, although section 144 forbids it. ${wilful ? 'The auditor knew this, and meant to deceive the members.' : 'The auditor believed that it was allowed, and meant to deceive nobody.'} The remuneration for the audit was ${rupees(pay)}. A wrong statement in the audit report caused the members a loss of ${rupees(loss)}. The auditor is convicted under section 147(2).`,
    parts: [
      {
        ask: 'Give the rule for the fine, work out the highest fine that is possible, and say whether prison is possible.',
        title: 'Punishment',
        points: [
          point('Rule', `a fine from ${rupees(least)} up to ${rupees(rule.cap)} or ${wilful ? 'eight' : 'four'} times the remuneration, whichever is less.`, `up to ${rupees(rule.cap)} or ${rule.times} times the remuneration, whichever is less`),
          point('Highest fine', `${rule.times} × ${rupees(pay)} = ${rupees(times)}. This is ${times < rule.cap ? 'less' : 'more'} than ${rupees(rule.cap)}, so the highest fine is ${rupees(Math.min(times, rule.cap))}.`, `highest fine ${rupees(Math.min(times, rule.cap))}`),
          point('Prison', wilful ? 'it is possible for up to one year, as the auditor acted knowingly and meant to deceive.' : 'it is not possible under this section, as the auditor did not mean to deceive.', wilful ? 'prison up to one year' : 'no prison without the intention to deceive'),
        ],
      },
      {
        ask: 'What else does the auditor owe after the conviction, and to whom?',
        title: 'After the conviction',
        points: [point('Refund', `the remuneration of ${rupees(pay)} goes back to the company.`, `refund of ${rupees(pay)}`), point('Damages', `the loss of ${rupees(loss)} from the misleading report is made good to the members.`, `damages of ${rupees(loss)}`)],
      },
      rng.pick([partners(), classAction(rng), MISFEASANCE]),
    ],
    conventions: [LAW],
    watch: ['Read first whether the auditor **meant to deceive**. It decides on the pair of numbers and on prison.', '**Whichever is less**: compare the two amounts, and take the smaller one.', 'Fine, refund and damages stand side by side. One does not replace the other.'],
  });
}
function check(s: DeskSheet): boolean {
  const t = s.prompt.text;
  const pay = Number((/audit was ₹ ([\d,]+)\./.exec(t)?.[1] ?? '').replace(/,/g, ''));
  const rule = /meant to deceive the members/.test(t) ? FINE.wilful : FINE.plain;
  const a = s.answer[0]?.text ?? '';
  return a.includes(`the highest fine is ${rupees(Math.min(rule.cap, rule.times * pay))}.`) && a.includes(rule === FINE.wilful ? 'possible for up to one year' : 'not possible') && (s.answer[1]?.text ?? '').includes(`remuneration of ${rupees(pay)} goes back`);
}
export const faultUnit = theoryUnit('U10', 3, 'Cases: an auditor at fault', 'The highest fine, prison, refund and damages, and who answers beside the auditor', build, check);
