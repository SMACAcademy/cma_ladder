/**
 * L11 price (c6): the money consideration (Section 2(10)), its ascertainment (Section 9) and a price
 * to be fixed by a third party's valuation (Section 10).
 */
import type { NumericQuestion } from '@/content/types';
import { rich } from '@/content/rich';
import type { Template } from '../api';
import {
  BULK, FIRMS, PEOPLE, SGA, WHOLE_ANSWER, bankMcq, err, meta, numericBody, pickNames, qtyText, rupees, rupeesIn, type Body, type McqScenario
} from './L11.shared';

export const ROUTE = {
  manner: 'In the manner the contract fixes, under Section 9(1)',
  dealing: 'By the course of dealing between the parties, under Section 9(1)',
  reasonable: 'The buyer pays a reasonable price, under Section 9(2)',
  void: 'The contract fails for want of a price',
  avoided: 'The agreement is avoided under Section 10(1), and nothing is payable',
  part: 'The buyer pays a reasonable price for the goods delivered and appropriated, and the rest of the agreement is avoided',
  damages: 'The party not at fault may sue the party at fault for damages, under Section 10(2)',
} as const;

const R = ROUTE;

export const ROUTE_SCENARIOS: McqScenario[] = [
  {
    id: 'manner',
    text: '{s} agreed to supply {n} {units} of {g} to {b}, at the rate published by the local market committee on the day of delivery.',
    answer: R.manner,
    wrong: [
      err(R.reasonable, 'Went to a reasonable price too soon.', 'A reasonable price applies only if the contract, an agreed manner and the course of dealing all fail to fix the price.', true),
      err(R.void, 'Thought a price must be a figure at the contract.', 'Section 9(1) lets a price be left to be fixed in a manner the contract agrees.'),
      err(R.dealing, 'Looked for past dealings.', 'The contract itself gives the method.'),
    ],
    rule: 'Under Section 9(1) a price may be left to be fixed in a manner agreed in the contract, so a named published rate is enough.',
  },
  {
    id: 'dealing',
    text: 'For three years, {b} has ordered {g} from {s}, and has always been billed and has always paid at the list price of {s} less a fixed trade discount. A new order for {n} {units} says nothing about price.',
    answer: R.dealing,
    wrong: [
      err(R.reasonable, 'Went to a reasonable price too soon.', 'Section 9(2) applies only where the course of dealing does not settle the price.', true),
      err(R.void, 'Thought a price must be written in each contract.', 'Section 9(1) lets the course of dealing determine the price.'),
      err(R.manner, 'Looked for a method in the contract.', 'This order states no method; the settled practice between the two does the work.'),
    ],
    rule: 'Under Section 9(1) a price may be determined by the course of dealing between the parties.',
  },
  {
    id: 'reasonable',
    text: '{s} sold and delivered {n} {units} of {g} to {b}. The two had never dealt before, and nothing was said about the price or how to fix it.',
    answer: R.reasonable,
    wrong: [
      err(R.void, 'Thought silence on price makes the contract fail.', 'Section 9(2) fills the gap with a reasonable price.', true),
      err(R.dealing, 'Assumed past dealings.', 'The two had never dealt before.'),
      err(R.manner, 'Looked for a method in the contract.', 'The contract states no method.'),
    ],
    rule: 'Under Section 9(2), where the price is not determined by the contract, an agreed manner or the course of dealing, the buyer pays a reasonable price, which is a question of fact in each case.',
  },
  {
    id: 'valuer-none',
    text: '{s} agreed to sell a {art} to {b} at a price to be fixed by {p}, a valuer. {p} has gone abroad and cannot make the valuation. The {art} is still with {s}.',
    answer: R.avoided,
    wrong: [
      err(R.reasonable, 'Applied Section 9(2) to a failed valuation.', 'Where the parties chose a valuer, Section 10(1) applies: the agreement is avoided, and nothing was delivered to pay for.', true),
      err(R.damages, 'Looked for someone at fault.', 'Neither party prevented the valuation.'),
      err(R.part, 'Applied the proviso without any delivery.', 'The proviso needs goods delivered to and appropriated by the buyer.'),
    ],
    rule: 'Under Section 10(1), where a third party who is to fix the price cannot or does not do so, the agreement is avoided.',
  },
  {
    id: 'valuer-part',
    text: '{s} agreed to sell {n} {units} of {g} to {b} at a price to be fixed by {p}, a valuer. {s} delivered part of the goods, and {b} used them. {p} then refused to make the valuation.',
    answer: R.part,
    wrong: [
      err(R.avoided, 'Stopped before the proviso.', 'The proviso to Section 10(1) makes the buyer pay a reasonable price for goods delivered and appropriated.', true),
      err(R.reasonable, 'Stretched the reasonable price to the whole.', 'Only the part delivered and appropriated is paid for; the rest of the agreement is avoided. Goods not delivered need not be taken.'),
      err(R.damages, 'Looked for someone at fault.', 'Neither party prevented the valuation.'),
    ],
    rule: 'Under the proviso to Section 10(1), if the goods or any part of them have been delivered to and appropriated by the buyer, the buyer pays a reasonable price for them.',
  },
  {
    id: 'valuer-fault',
    text: '{s} agreed to sell a {art} to {b} at a price to be fixed by {p}, a valuer. {s} would not let {p} inspect the {art}, so {p} could not make the valuation. Nothing has been delivered.',
    answer: R.damages,
    wrong: [
      err(R.avoided, 'Stopped at the failed valuation.', 'The agreement fails, but Section 10(2) gives the party not at fault a suit against the party who prevented the valuation.', true),
      err(R.reasonable, 'Applied Section 9(2) to a failed valuation.', 'A reasonable price is not the remedy here, and nothing has been delivered.'),
      err(R.part, 'Applied the proviso without any delivery.', 'The proviso needs goods delivered to and appropriated by the buyer.'),
    ],
    rule: 'Under Section 10(2), where the third party is prevented from making the valuation by the fault of the seller or buyer, the party not at fault may sue the party at fault for damages.',
  },
];

export const ROUTE_KEY: Record<string, string> = {
  manner: R.manner,
  dealing: R.dealing,
  reasonable: R.reasonable,
  'valuer-none': R.avoided,
  'valuer-part': R.part,
  'valuer-fault': R.damages,
};

export const mcqPriceRouteTemplate = bankMcq({
  id: 'L11.mcq-price-route',
  conceptId: 'c6',
  difficulty: 'medium',
  ask: 'How does the Act deal with the price here?',
  scenarios: ROUTE_SCENARIOS,
  key: ROUTE_KEY,
  hints: ['Section 9 goes in order: the contract, then an agreed manner, then the course of dealing, then a reasonable price.', 'If a third party was to value the goods, go to Section 10 instead.'],
});

// ---------------------------------------------------------------- c6: working out the price

export const numValuationTemplate: Template<NumericQuestion> = {
  ...meta('L11.num-valuation', 'c6', 'numeric', 'medium', 2),
  generate(rng): Body<NumericQuestion> | null {
    const [S = '', B = ''] = pickNames(rng, FIRMS, 2);
    const [V = ''] = pickNames(rng, PEOPLE, 1);
    const g = rng.pick(BULK);
    const qty = rng.step(g.qty[0], g.qty[1], g.qty[2]);
    const part = Math.round((qty * rng.pick([40, 50, 60])) / 100);
    const fair = rng.step(g.low, g.high, 100);
    const asked = fair + rng.pick([200, 300, 400]);
    const answer = part * fair;
    return numericBody({
      prompt: rich(
        `${S} agreed to sell ${qtyText(qty)} ${g.units} of ${g.name} to ${B} at a price to be fixed by ${V}, a valuer. ${S} delivered ${qtyText(part)} ${g.units}, and ${B} used them in its business. ${V} then refused to make the valuation, through no fault of either party. ${S} had been hoping for ${rupees(asked)} per ${g.unit}; a reasonable price on the facts is found to be ${rupees(fair)} per ${g.unit}. How much must ${B} pay?`,
      ),
      conventions: [SGA, WHOLE_ANSWER, 'Nothing has been paid so far.'],
      hints: ['Section 10(1): what happens to the agreement when the valuer does not act?', 'The proviso: what about goods already delivered and appropriated?'],
      working: [{ title: 'Goods delivered and appropriated × reasonable price', text: `${qtyText(part)} × ${rupees(fair)} = ${rupees(answer)}` }],
      explanation: `The agreement is avoided, but the buyer pays a reasonable price for what was delivered and appropriated: ${rupees(answer)}.`,
      answer,
      errors: [
        err(qty * fair, 'Charged for the whole contract quantity.', 'The agreement is avoided as to goods not delivered; only goods delivered and appropriated are paid for.', true),
        err(part * asked, 'Used the rate the seller hoped for.', 'The proviso says a reasonable price, not the price one party wanted.'),
        err(qty * asked, 'Charged the whole quantity at the rate the seller hoped for.', 'Neither the quantity nor the rate is right.'),
      ],
    });
  },
  verify(q) {
    const t = q.prompt.text;
    const part = Number(/ delivered ([\d,]+) /.exec(t)?.[1]?.replace(/,/g, ''));
    const [, fair] = rupeesIn(t);
    return part > 0 && fair !== undefined && /a reasonable price on the facts is found to be/.test(t) && q.answer === part * fair;
  },
};

// ---------------------------------------------------------------- c6: long case

export const priceTemplates: Template[] = [mcqPriceRouteTemplate,] as Template[];
