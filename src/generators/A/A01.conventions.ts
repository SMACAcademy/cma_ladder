/**
 * A01 templates on the conventions: consistency, conservatism (prudence), materiality and full
 * disclosure (c7).
 */
import type { NumericQuestion } from '@/content/types';
import { table } from '@/content/rich';
import type { Template } from '../api';
import type { Rng } from '../rng';
import {
  LOWER_OF,
  WHOLE_RUPEES,
  byRules,
  caseMcqTemplate,
  err,
  meta,
  numericBody,
  pickCast,
  rupees,
  rupeesIn,
  tf,
  tfTemplate,
  type Body,
  type Cast,
  type McqCase,
} from './A01.shared';

const CONSISTENCY = 'Consistency';
const CONSERVATISM = 'Conservatism (prudence)';
const MATERIALITY = 'Materiality';
const DISCLOSURE = 'Full disclosure';
const ENTITY = 'Business entity concept';
const MATCHING = 'Matching concept';
const GOING = 'Going concern concept';
const PERIOD = 'Periodicity concept';
const MONEY = 'Money measurement concept';

const labelCase = (ask: string) => (text: string, correct: string, errors: McqCase['errors'], working: string): McqCase => ({
  text: `${text}\n\n${ask}`,
  correct,
  errors,
  working,
  explanation: `${correct}. ${working}`,
});

// ---------------------------------------------------------------- c7: which convention

const conventionCase = labelCase('Which accounting convention does this follow?');

const conventionCases = [
  (c: Cast) =>
    conventionCase(
      `${c.firm} has valued its inventory on the first-in, first-out basis for years and does so again this year, so that this year’s profit can be compared with last year’s.`,
      CONSISTENCY,
      [
        err(DISCLOSURE, 'Thought the point is telling readers which method is used.', 'Disclosure says which method is used; using the same method year after year is consistency.', true),
        err(CONSERVATISM, 'Thought the choice of method is about caution.', 'Nothing here is about providing for losses; the point is keeping the same method.'),
        err(MATERIALITY, 'Thought the point is the size of the inventory.', 'The treatment is about using the same method each year, not about whether the amount is significant.'),
      ],
      'Applying the same accounting policy from one year to the next keeps the results comparable.',
    ),
  (c: Cast) =>
    conventionCase(
      `${c.company} provides in its accounts for the loss it expects on a lawsuit it is likely to lose, but does not record the gain it hopes for from another case it expects to win.`,
      CONSERVATISM,
      [
        err(DISCLOSURE, 'Thought the treatment is about informing readers.', 'Disclosure informs; recognising the likely loss while leaving out the hoped-for gain is prudence.', true),
        err(MATERIALITY, 'Thought the gain is left out because it is small.', 'The gain is left out because it is uncertain, not because of its size.'),
        err(CONSISTENCY, 'Thought the treatment is about following last year’s method.', 'Nothing is said about earlier years; the point is caution about losses and gains.'),
      ],
      'Prudence requires a likely loss to be provided for but does not allow an uncertain gain to be recognised.',
    ),
  (c: Cast, rng: Rng) => {
    const price = rng.step(150, 450, 10);
    return conventionCase(
      `${c.firm} buys a stapler for ${rupees(price)} that will last several years, and writes the whole amount off as an expense at once instead of depreciating it.`,
      MATERIALITY,
      [
        err(CONSERVATISM, 'Thought writing it off is done out of caution.', 'Writing it off does lower profit, but the reason is that the amount is too small to affect anyone’s decisions.', true),
        err(CONSISTENCY, 'Thought the reason is following an earlier method.', 'The treatment rests on the small size of the amount, not on past practice.'),
        err(DISCLOSURE, 'Thought the point is how the item is shown to readers.', 'The question is whether the amount is significant enough to account for separately, which is materiality.'),
      ],
      'An amount too small to influence the decisions of users can be treated in the simplest way.',
    );
  },
  (c: Cast) =>
    conventionCase(
      `${c.company} gives notes to its accounts setting out the accounting policies it follows and a guarantee it has given for a supplier’s bank loan.`,
      DISCLOSURE,
      [
        err(CONSISTENCY, 'Thought listing the policies points to consistency.', 'Consistency is keeping the same policies; setting out the policies and the guarantee for readers is full disclosure.', true),
        err(CONSERVATISM, 'Thought mentioning the guarantee is done out of caution.', 'The guarantee is not provided for as a loss; it is disclosed so that readers know of it.'),
        err(MATERIALITY, 'Thought the notes exist because the amounts are small.', 'The notes give readers significant information; materiality only decides what is significant enough to include.'),
      ],
      'All information that matters to users, including policies and commitments such as guarantees, should be disclosed.',
    ),
  (c: Cast, rng: Rng) => {
    const nrv = rng.step(60000, 200000, 5000);
    const cost = nrv + rng.step(10000, 60000, 5000);
    return conventionCase(
      `The closing inventory of ${c.firm} cost ${rupees(cost)}, but it can now be sold for only ${rupees(nrv)} after selling expenses. The firm shows it at ${rupees(nrv)}.`,
      CONSERVATISM,
      [
        err('Historical cost concept', 'Thought the historical cost concept explains the figure.', 'The historical cost concept would keep the inventory at cost; writing it down to the lower realisable value is prudence.', true),
        err(CONSISTENCY, 'Thought the write-down is about following last year’s method.', 'Nothing is said about earlier years; the write-down provides for an expected loss.'),
        err(DISCLOSURE, 'Thought the figure is chosen to inform readers.', 'The amount itself is reduced; that is recognising a loss, not just disclosing it.'),
      ],
      'Valuing inventory at the lower of cost and net realisable value provides for the expected loss, which is prudence.',
    );
  },
  (c: Cast, rng: Rng) => {
    const postage = rng.int(20, 95);
    return conventionCase(
      `Small items such as ${rupees(postage)} spent on postage are shown by ${c.firm} together under sundry expenses rather than as separate items.`,
      MATERIALITY,
      [
        err(DISCLOSURE, 'Thought full disclosure needs every item shown separately.', 'Full disclosure covers information that matters; amounts this small need not be shown separately, which is materiality.', true),
        err(CONSISTENCY, 'Thought grouping is about following last year’s format.', 'The reason for grouping is the small size of the amounts.'),
        err(CONSERVATISM, 'Thought grouping small items is a cautious practice.', 'Grouping does not change profit at all; it is about what is significant enough to show.'),
      ],
      'Items too small to influence users’ decisions can be grouped together.',
    );
  },
];

const judgeConvention = byRules<string>([
  [/first-in, first-out basis for years and does so again/, CONSISTENCY],
  [/loss it expects on a lawsuit it is likely to lose/, CONSERVATISM],
  [/buys a stapler for/, MATERIALITY],
  [/gives notes to its accounts setting out the accounting policies/, DISCLOSURE],
  [/can now be sold for only .* after selling expenses/, CONSERVATISM],
  [/spent on postage are shown/, MATERIALITY],
]);

export const mcqWhichConventionTemplate = caseMcqTemplate({
  id: 'A01.mcq-which-convention',
  conceptId: 'c7',
  difficulty: 'medium',
  cases: conventionCases,
  hints: ['Same method every year, caution about losses, size of the amount, or telling readers everything that matters?'],
  judge: judgeConvention,
});

// ---------------------------------------------------------------- c7: which concept or convention is violated

const violatedCase = labelCase('Which accounting concept or convention has been violated?');

const violatedCases = [
  (c: Cast, rng: Rng) => {
    const rent = rng.step(12000, 40000, 500);
    return violatedCase(
      `${c.owner} pays the monthly rent of ${rupees(rent)} for the family flat out of the bank account of ${c.firm} and records it as rent expense of the firm.`,
      ENTITY,
      [
        err(MATCHING, 'Thought the error is about charging the rent to the wrong period.', 'Matching sets a period’s expenses against its revenue; the flaw here is that the rent is not an expense of the firm at all.', true),
        err(MATERIALITY, 'Thought the problem is the size of the amount.', 'A personal expense is never the firm’s expense, however small.'),
        err(PERIOD, 'Thought the rent has been put in the wrong year.', 'The rent is for the current month; the problem is whose expense it is.'),
      ],
      'The owner and the business are separate, so the rent of the owner’s home is drawings, not an expense of the firm.',
    );
  },
  (c: Cast) =>
    violatedCase(
      `${c.firm} switches its inventory valuation between first-in, first-out and weighted average each year, choosing whichever shows a steadier profit.`,
      CONSISTENCY,
      [
        err(CONSERVATISM, 'Thought the switching is a matter of caution.', 'Switching to smooth profit is not caution; it destroys comparison between years, which consistency protects.', true),
        err(MATERIALITY, 'Thought the problem is the size of the inventory.', 'The flaw is changing the method without a proper reason, whatever the amount.'),
        err(DISCLOSURE, 'Thought the only problem is a lack of disclosure.', 'Even if disclosed, changing policy each year just to steady the profit breaks consistency.'),
      ],
      'A policy may be changed only for a proper reason, such as a law, an accounting standard or a more appropriate presentation, not to manage profit.',
    ),
  (c: Cast, rng: Rng) => {
    const premium = rng.step(60000, 240000, 12000);
    return violatedCase(
      `On 1 January 2027 ${c.firm} pays ${rupees(premium)} for fire insurance covering the twelve months to 31 December 2027, and charges the whole amount to its profit for the year ended 31 March 2027.`,
      MATCHING,
      [
        err(CONSERVATISM, 'Thought charging more is acceptable prudence.', 'Prudence does not allow next year’s cost to be charged this year; each cost goes to the period it benefits.', true),
        err(GOING, 'Thought the problem is the continuity of the business.', 'The business is continuing; the flaw is the period to which the cost is charged.'),
        err(MATERIALITY, 'Thought the amount is too small to matter.', 'Nine months of a large premium belong to next year; that is significant.'),
      ],
      'Only three months of the cover fall in this year; the other nine months are a prepaid expense, to be matched with next year’s revenue.',
    );
  },
  (c: Cast, rng: Rng) => {
    const loan = rng.step(2000000, 9000000, 500000);
    return violatedCase(
      `${c.company} has guaranteed a bank loan of ${rupees(loan)} taken by another company, but mentions the guarantee nowhere in its financial statements or notes.`,
      DISCLOSURE,
      [
        err(MATERIALITY, 'Named the test of significance instead of the rule that was broken.', 'The guarantee is large, so it is material; it is the failure to disclose a material fact that breaks full disclosure.', true),
        err(CONSERVATISM, 'Thought the guarantee should have been charged as a loss.', 'No loss is expected yet; the flaw is that readers are not told about the guarantee.'),
        err(CONSISTENCY, 'Thought the problem is a change of method.', 'No method has changed; information that matters has been left out.'),
      ],
      'A significant commitment such as a guarantee must be disclosed so that users are not misled.',
    );
  },
  (c: Cast, rng: Rng) => {
    const debt = rng.step(40000, 200000, 5000);
    return violatedCase(
      `A customer who owes ${c.firm} ${rupees(debt)} has gone into serious financial difficulty and is unlikely to pay, but the firm makes no provision for the likely loss, hoping the customer will recover.`,
      CONSERVATISM,
      [
        err(DISCLOSURE, 'Thought a note about the debt would be enough.', 'Telling readers is not enough; prudence requires the likely loss to be provided for in the accounts.', true),
        err(CONSISTENCY, 'Thought the problem is a change of method.', 'Nothing is said about a change; the flaw is ignoring a likely loss.'),
        err(MONEY, 'Thought the doubtful debt cannot be measured in money.', 'The amount owed is known in rupees; the problem is that the likely loss is ignored.'),
      ],
      'A loss that is likely must be provided for, even before it is certain.',
    );
  },
];

const judgeViolated = byRules<string>([
  [/for the family flat out of the bank account/, ENTITY],
  [/switches its inventory valuation between/, CONSISTENCY],
  [/fire insurance covering the twelve months to 31 December 2027/, MATCHING],
  [/mentions the guarantee nowhere/, DISCLOSURE],
  [/is unlikely to pay, but the firm makes no provision/, CONSERVATISM],
]);

export const mcqConceptViolatedTemplate = caseMcqTemplate({
  id: 'A01.mcq-concept-violated',
  conceptId: 'c7',
  difficulty: 'complex',
  cases: violatedCases,
  hints: ['Say what the right treatment would be, then name the idea that requires it.', 'Several ideas may sound close; pick the one whose rule is broken.'],
  conventions: ['The financial year runs from 1 April to 31 March.'],
  judge: judgeViolated,
});

// ---------------------------------------------------------------- c7: closing inventory at the lower of cost and net realisable value

const GOODS = ['Cotton shirts', 'Steel almirahs', 'Ceiling fans', 'Pressure cookers', 'School bags', 'LED bulbs', 'Wall clocks', 'Water filters'] as const;

export const numericInventoryLowerTemplate: Template<NumericQuestion> = {
  ...meta('A01.numeric-inventory-lower', 'c7', 'numeric', 'medium', 2),
  kind: 'numeric',
  generate(rng): Body<NumericQuestion> | null {
    const c = pickCast(rng);
    const names = rng.shuffle(GOODS).slice(0, 3);
    const costs = names.map(() => rng.step(40000, 250000, 5000));
    // Item 1 has fallen below cost, item 2 is above cost, item 3 either way.
    const nrvs = costs.map((cost, i) => {
      const down = i === 0 || (i === 2 && rng.bool());
      return down ? cost - rng.step(5000, Math.min(40000, cost - 20000), 5000) : cost + rng.step(5000, 60000, 5000);
    });
    const order = rng.shuffle([0, 1, 2]);
    const rows = order.map((i) => [names[i] ?? '', costs[i] ?? 0, nrvs[i] ?? 0] as const);
    const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
    const lower = sum(rows.map(([, cost, nrv]) => Math.min(cost, nrv)));
    const totalCost = sum(costs);
    const totalNrv = sum(nrvs);
    const higher = sum(rows.map(([, cost, nrv]) => Math.max(cost, nrv)));
    return numericBody({
      prompt: {
        text: `${c.owner} is valuing the closing inventory of ${c.firm} on 31 March 2027. Find the amount at which the closing inventory should be shown.`,
        tables: [table(['Item', 'Cost', 'Net realisable value'], rows.map(([name, cost, nrv]) => [name, rupees(cost), rupees(nrv)]))],
      },
      conventions: [LOWER_OF, 'Cost and net realisable value are compared item by item.', WHOLE_RUPEES],
      hints: ['For each item, take the lower of cost and net realisable value.', 'Add the lower figures.'],
      working: [
        ...rows.map(([name, cost, nrv]) => ({ title: name, text: `Lower of ${rupees(cost)} and ${rupees(nrv)} = ${rupees(Math.min(cost, nrv))}` })),
        { title: 'Total', text: `${rows.map(([, cost, nrv]) => rupees(Math.min(cost, nrv))).join(' + ')} = ${rupees(lower)}` },
      ],
      explanation: `Prudence requires an expected loss to be recognised but an expected gain to wait until it is realised, so each item is taken at the lower of cost and net realisable value: ${rupees(lower)}.`,
      answer: lower,
      errors: [
        err(totalCost, 'Valued every item at cost.', 'An item whose net realisable value has fallen below cost must be written down; prudence does not let the expected loss wait.', true),
        err(totalNrv, 'Valued every item at net realisable value.', 'Items worth more than cost stay at cost; showing them higher would anticipate a profit not yet realised.'),
        err(higher, 'Took the higher of cost and net realisable value for each item.', 'Prudence takes the lower figure, never the higher.'),
      ],
    });
  },
  verify(q) {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    if (rows.length !== 3) return false;
    // A second route: total cost less the shortfall of each item that has fallen below cost.
    let total = 0;
    let shortfall = 0;
    for (const r of rows) {
      const [cost, nrv] = [rupeesIn(r[1] ?? '')[0], rupeesIn(r[2] ?? '')[0]];
      if (cost === undefined || nrv === undefined) return false;
      total += cost;
      if (nrv < cost) shortfall += cost - nrv;
    }
    return total - shortfall === q.answer && q.display === rupees(q.answer);
  },
};

// ---------------------------------------------------------------- c7: true/false on the conventions

const conventionItems = [
  (c: Cast) =>
    tf(
      `Under the convention of conservatism, ${c.firm} provides for all known and likely losses but does not recognise a profit until it is realised.`,
      true,
      'Prudence means recognising expected losses at once while recognising gains only when they are realised.',
      'Thought prudence treats expected gains and losses alike.',
      'The convention is lopsided on purpose: losses are anticipated, gains are not.',
    ),
  (c: Cast) =>
    tf(
      `Conservatism allows ${c.company} to build secret reserves by deliberately understating its assets and profits.`,
      false,
      'Prudence is caution in the face of uncertainty; it does not permit deliberate understatement or secret reserves, which would make the statements unreliable.',
      'Treated prudence as a licence to understate.',
      'Deliberately understating profit misleads users as much as overstating it.',
    ),
  (c: Cast) =>
    tf(
      `${c.company} may change an accounting policy if a law or an accounting standard requires it, or if the change gives a more appropriate presentation, and should disclose the change and its effect.`,
      true,
      'Consistency does not forbid change: a policy may be changed for one of these reasons, and the change and its effect are disclosed.',
      'Thought consistency forbids any change of policy.',
      'A change for a proper reason, disclosed, still lets users compare the years.',
    ),
  (c: Cast) =>
    tf(
      `Under the consistency convention, once ${c.firm} has chosen an accounting policy it can never change it.`,
      false,
      'A policy can be changed when a law or an accounting standard requires it or when the change gives a more appropriate presentation; consistency only rules out changes without good reason.',
      'Read consistency as an absolute ban on change.',
      'Consistency protects comparability, which a justified and disclosed change does not destroy.',
    ),
  (c: Cast) =>
    tf(
      `Whether an item in the accounts of ${c.company} is material depends on its nature as well as its amount, so even a small amount can be material.`,
      true,
      'An item is material if leaving it out or misstating it could influence users’ decisions; some items matter because of their nature, whatever their size.',
      'Judged materiality by amount alone.',
      'A small payment of an unusual or sensitive kind can still matter to users.',
    ),
  (c: Cast) =>
    tf(
      `Under the full disclosure convention, ${c.company} must show every transaction, however small, as a separate line in its financial statements.`,
      false,
      'Full disclosure requires all information that matters to be disclosed; under materiality, small items can be grouped together.',
      'Thought full disclosure means showing everything separately.',
      'Too much detail hides what matters; disclosure is about significant information.',
    ),
  (c: Cast, rng: Rng) => {
    const cost = rng.step(80000, 300000, 5000);
    const fallen = rng.bool();
    const nrv = fallen ? cost - rng.step(10000, 50000, 5000) : cost + rng.step(10000, 50000, 5000);
    const truth = rng.bool();
    const lower = Math.min(cost, nrv);
    const claimed = truth ? lower : Math.max(cost, nrv);
    return tf(
      `The closing inventory of ${c.firm} cost ${rupees(cost)} and its net realisable value is ${rupees(nrv)}. Under conservatism it is shown at ${rupees(claimed)}.`,
      truth,
      truth
        ? `Inventory is shown at the lower of cost and net realisable value, ${rupees(lower)}.`
        : `Inventory is shown at the lower of cost and net realisable value, which is ${rupees(lower)}, not ${rupees(claimed)}.`,
      truth ? 'Expected inventory always to be shown at cost, or always at net realisable value.' : 'Took the higher of cost and net realisable value.',
      'Prudence takes the lower of cost and net realisable value: a loss is recognised, a gain is not anticipated.',
    );
  },
];

const judgeConventions = byRules<boolean>([
  [/provides for all known and likely losses but does not recognise a profit/, true],
  [/build secret reserves/, false],
  [/may change an accounting policy if a law or an accounting standard requires it/, true],
  [/it can never change it/, false],
  [/depends on its nature as well as its amount/, true],
  [/must show every transaction, however small, as a separate line/, false],
  [
    /closing inventory of .* cost .* and its net realisable value is/,
    (t) => {
      const [cost, nrv, claimed] = rupeesIn(t);
      return cost !== undefined && nrv !== undefined && claimed !== undefined ? claimed === Math.min(cost, nrv) : undefined;
    },
  ],
]);

export const tfConventionsTemplate = tfTemplate({
  id: 'A01.tf-conventions',
  conceptId: 'c7',
  difficulty: 'complex',
  items: conventionItems,
  hints: ['Prudence: anticipate losses, not gains, and never understate on purpose.', 'Consistency allows a change for a proper reason, disclosed.'],
  judge: judgeConventions,
});

// ---------------------------------------------------------------- c7: concept or convention

const CONCEPTS = ['Business entity', 'Going concern', 'Periodicity', 'Money measurement', 'Accrual', 'Dual aspect', 'Matching', 'Realisation', 'Historical cost'] as const;
const CONVENTIONS = ['Conservatism', 'Consistency', 'Materiality', 'Full disclosure'] as const;

const NOT_CONVENTION = 'Concepts are the assumptions on which the books rest. The four conventions are conservatism, consistency, materiality and full disclosure.';
const NOT_CONCEPT = 'It is one of the four conventions, the customs that guide how statements are prepared.';

function sortCase(c: Cast, rng: Rng): McqCase {
  const wantConvention = rng.bool();
  const [from, others] = wantConvention ? [CONVENTIONS, CONCEPTS] : [CONCEPTS, CONVENTIONS];
  const correct = rng.pick<string>(from);
  const wrong = rng.shuffle<string>(others).slice(0, 3);
  const asked = wantConvention ? 'an accounting convention, not a concept' : 'an accounting concept, not a convention';
  return {
    text: `${c.other} is sorting the ideas behind the accounts of ${c.firm} into concepts and conventions. Which of these is ${asked}?`,
    correct,
    errors: wrong.map((w, i) => err(w, wantConvention ? `Took the ${w.toLowerCase()} concept for a convention.` : `Took the convention of ${w.toLowerCase()} for a concept.`, wantConvention ? NOT_CONVENTION : NOT_CONCEPT, i === 0 ? true : undefined)),
    working: 'Conservatism, consistency, materiality and full disclosure are the four conventions. The others are concepts.',
    explanation: `${correct}. ${wantConvention ? 'It is one of the four conventions; the other three options are concepts.' : 'It is a concept; the other three options are conventions.'}`,
  };
}

export const mcqConceptOrConventionTemplate = caseMcqTemplate({
  id: 'A01.mcq-concept-or-convention',
  conceptId: 'c7',
  difficulty: 'easy',
  cases: [sortCase],
  hints: ['There are only four conventions. Name them first.', 'A concept is an assumption the books rest on; a convention is a custom in preparing the statements.'],
  judge: (prompt, q) => {
    const wantConvention = /is an accounting convention, not a concept/.test(prompt);
    const fits = q.options.filter((o) => (CONVENTIONS as readonly string[]).includes(o.text) === wantConvention);
    return fits.length === 1 ? fits[0]?.text : undefined;
  },
});

export const conventionsTemplates: Template[] = [
  mcqWhichConventionTemplate,
  mcqConceptViolatedTemplate,
  numericInventoryLowerTemplate,
  tfConventionsTemplate,
  mcqConceptOrConventionTemplate,
] as Template[];

