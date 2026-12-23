/**
 * E11 oligopoly: its features (c5), the kinked demand curve and rigid prices (c6), and cartels (c7). Every
 * schedule is rejected when two prices tie for the top profit, and every verify works the answer again from
 * the printed table.
 */
import type { McqQuestion } from '@/content/types';
import { rich, table } from '@/content/rich';
import type { Template } from '../api';
import { bestAt } from './E11.math';
import { RIVALS, answerText, count, err, mcqMeta, rowNumbers, rupees, rupeesIn, statementTemplate, textMcq, withRetries, type McqBody, type Statement } from './E11.shared';

const column = (q: McqQuestion, c: number) => (q.prompt.tables?.[0]?.rows ?? []).map((_, r) => rowNumbers(q, r)[c] as number);

const SALES_ESTIMATE = 'The figures show what the firm would sell, allowing for the way rivals respond.';
const CONSTANT_COST = 'Cost per unit is the same at every output, and there are no other costs.';

// ---------------------------------------------------------------- c5 medium: the features of oligopoly

export const OLIGOPOLY_STATEMENTS: Statement[] = [
  {
    text: 'Oligopoly is competition among the few: roughly two to ten sellers of a homogeneous or differentiated product.',
    truth: true,
    reason: 'A market with so few sellers, whatever the product, is an oligopoly, and each seller is large enough to affect the others.',
    mistake: 'Did not know how few sellers make an oligopoly.',
    why: 'The few sellers are what set oligopoly apart from monopolistic competition.',
  },
  {
    text: 'Strategic interdependence is the most important feature of oligopoly.',
    truth: true,
    reason: 'With only a few sellers, any change by one firm affects its rivals directly, so each must allow for their reactions.',
    mistake: 'Did not see interdependence as the central feature of oligopoly.',
    why: 'What marks out oligopoly is that each firm’s result depends on what its rivals do.',
  },
  {
    text: 'An oligopolist cannot be sure of its demand curve, because rivals’ reactions keep shifting it.',
    truth: true,
    reason: 'When the firm changes its price, rivals respond and that changes the firm’s own sales, so no single definite demand curve holds.',
    mistake: 'Thought an oligopolist always knows its demand curve.',
    why: 'Its demand depends on rivals’ reactions, which it can only guess at.',
  },
  {
    text: 'Advertising and selling costs matter greatly under oligopoly, as firms try to gain or hold market share without a price war.',
    truth: true,
    reason: 'Undercutting one another could start a price war, so firms prefer to compete on a non-price basis.',
    mistake: 'Thought oligopolists compete mainly by cutting prices.',
    why: 'A price cut is quickly matched, so firms turn to advertising and promotion.',
  },
  {
    text: 'Firms in an oligopoly often leave their prices unchanged for long periods.',
    truth: true,
    reason: 'A rise is not followed and loses buyers, while a cut is copied and wins few, so firms hold the price.',
    mistake: 'Thought few rivals means frequent price changes.',
    why: 'Neither a rise nor a cut brings a gain when rivals react.',
  },
  {
    text: 'An oligopoly always sells a homogeneous product.',
    truth: false,
    reason: 'The product may be the same for all the firms, as with steel, or differ from firm to firm, as with cars.',
    mistake: 'Thought every oligopoly sells an identical product.',
    why: 'Cars and phones are sold by a few firms, and they are not identical.',
  },
  {
    text: 'Under oligopoly each firm is too small to influence the market.',
    truth: false,
    reason: 'Each of the few firms is large relative to the market, and together they control most of it.',
    mistake: 'Gave the oligopolist the position of a small competitive firm.',
    why: 'Big market shares are why rivals must react to each move.',
  },
  {
    text: 'An oligopolist can ignore its rivals, since each firm sets its own price.',
    truth: false,
    reason: 'A firm that ignores or misjudges its rivals’ responses is likely to see its profit suffer, because they will retaliate.',
    mistake: 'Thought the firms decide independently of one another.',
    why: 'Interdependence means rivals’ reactions must be allowed for.',
  },
  {
    text: 'Entry into an oligopoly is free and easy, as under monopolistic competition.',
    truth: false,
    reason: 'Oligopolies generally have strong barriers to entry, much like those under monopoly, which let the few firms keep competitors out.',
    mistake: 'Took the free entry of monopolistic competition for a feature of oligopoly.',
    why: 'Barriers to entry are what keep the number of firms small.',
  },
];

export const oligopolyStatementsTemplate = statementTemplate({
  name: 'oligopoly-statements',
  conceptId: 'c5',
  difficulty: 'medium',
  version: 3,
  leads: [() => 'Think about a market with only a few large sellers.', (c) => `${c.who} is studying the few big firms that supply a country’s steel.`],
  statements: OLIGOPOLY_STATEMENTS,
  hints: ['Few firms means each one is large, and each must allow for what the others will do.'],
  keyTexts: ['An oligopolist can ignore its rivals, since each firm sets its own price.'],
});

// ---------------------------------------------------------------- c6 medium: the kinked demand curve in words

export const KINKED_STATEMENTS: Statement[] = [
  {
    text: 'The firm’s demand curve has a kink at the prevailing price.',
    truth: true,
    reason: 'The curve is elastic above the prevailing price and inelastic below it, so its slope changes at that price.',
    mistake: 'Did not place the kink at the prevailing price.',
    why: 'The difference in rivals’ reactions begins at the prevailing price.',
  },
  {
    text: 'The firm expects rivals to match a price cut but not a price rise.',
    truth: true,
    reason: 'Rivals cut to keep their customers, but gain customers by holding their prices when the firm raises its own.',
    mistake: 'Reversed the assumed reactions of rivals.',
    why: 'Each rival acts to protect or increase its own sales.',
  },
  {
    text: 'The segment of demand above the prevailing price is relatively elastic.',
    truth: true,
    reason: 'If the firm raises its price and rivals do not follow, it loses a large part of its sales to them.',
    mistake: 'Took the upper segment for the inelastic one.',
    why: 'A rise that nobody follows sends buyers to the rivals.',
  },
  {
    text: 'The model explains why oligopoly prices stay sticky even when costs change.',
    truth: true,
    reason: 'The firm expects to gain little from a cut and lose much from a rise, so it keeps to the prevailing price.',
    mistake: 'Did not see that the model is about price rigidity.',
    why: 'Sticky prices are what the hypothesis sets out to explain.',
  },
  {
    text: 'The segment of demand below the prevailing price is highly elastic.',
    truth: false,
    reason: 'Rivals match the cut, so the firm gains very few extra sales; the lower segment is inelastic.',
    mistake: 'Took the lower segment for the elastic one.',
    why: 'A cut that everyone follows leaves market shares almost unchanged.',
  },
  {
    text: 'Rivals are expected to follow a price rise, so that all firms raise prices together.',
    truth: false,
    reason: 'Rivals are expected not to follow a rise, because they welcome the customers it sends to them.',
    mistake: 'Assumed rivals follow a rise.',
    why: 'The rivals gain by holding their prices.',
  },
  {
    text: 'A firm on a kinked demand curve changes its price often to gain market share.',
    truth: false,
    reason: 'The firm sees no gain in moving either way, so it keeps to the prevailing price for long periods.',
    mistake: 'Thought the kink leads to frequent price changes.',
    why: 'The model predicts rigid prices, not frequent changes.',
  },
  {
    text: 'The kinked demand curve shows how the prevailing price is first arrived at.',
    truth: false,
    reason: 'The model takes the prevailing price as given and explains why it stays there, not how it was reached.',
    mistake: 'Thought the model explains the level of the price.',
    why: 'It explains the rigidity of a price already in place.',
  },
];

export const kinkedStatementsTemplate = statementTemplate({
  name: 'kinked-statements',
  conceptId: 'c6',
  difficulty: 'medium',
  leads: [() => 'Think about the kinked demand curve of an oligopolist.', (c) => `${c.who} is explaining why a few big firms in ${c.town} seldom change their prices.`],
  statements: KINKED_STATEMENTS,
  hints: ['Ask what rivals do after a cut and after a rise, and what that does to the firm’s sales.'],
  keyTexts: ['The segment of demand below the prevailing price is highly elastic.'],
});

// ---------------------------------------------------------------- c6 complex: a rise in cost leaves the price alone

export const kinkedCostChangeTemplate: Template<McqQuestion> = {
  ...mcqMeta('kinked-cost-change', 'c6', 'complex', 2),
  generate: withRetries((rng): McqBody | null => {
    const [firm] = rng.pick(RIVALS);
    const p0 = rng.step(100, 300, 20);
    const gap = rng.pick([10, 20]);
    const q0 = rng.step(2000, 10000, 500);
    const q1 = q0 - rng.step(800, Math.floor(q0 / 2), 100);
    const q2 = q0 + rng.step(100, Math.floor(q0 / 8) + 100, 100);
    const c1 = p0 - rng.step(30, 60, 10);
    const c2 = c1 + rng.pick([5, 8, 10, 12]);
    const prices = [p0 + gap, p0, p0 - gap];
    const sales = [q1, q0, q2];
    const profitAt = (c: number) => prices.map((p, i) => (p - c) * (sales[i] as number));
    if (c1 <= 0 || bestAt(profitAt(c1)) !== 1 || bestAt(profitAt(c2)) !== 1) return null;
    // The schedule must be kinked as taught: elastic above the prevailing price, inelastic below it, and no price below cost.
    const upper = ((q0 - q1) * p0) / (q0 * gap);
    const lower = ((q2 - q0) * p0) / (q0 * gap);
    if (upper <= 1 || lower >= 1 || c2 >= p0 - gap) return null;
    const hi = rupees(p0 + gap);
    const mid = rupees(p0);
    const lo = rupees(p0 - gap);
    const shown = (c: number) => prices.map((p, i) => `${rupees(p)}: ${rupees(profitAt(c)[i] as number)}`).join('; ');
    return textMcq(rng, {
      prompt: rich(`${firm}’s cost per unit rises from ${rupees(c1)} to ${rupees(c2)}. The table shows what the firm expects to sell at each price it could charge. Which price gives it the highest profit, before and after the rise in cost?`, [
        table(
          ['Price', 'Monthly sales (units)'],
          prices.map((p, i) => [rupees(p), count(sales[i] as number)]),
        ),
      ]),
      conventions: [SALES_ESTIMATE, CONSTANT_COST],
      hints: ['Profit at each price is (price − cost per unit) × sales.', 'Work out all three profits twice: once at each cost.'],
      working: [
        { title: `At cost ${rupees(c1)}`, text: shown(c1) },
        { title: `At cost ${rupees(c2)}`, text: shown(c2) },
      ],
      explanation: `${mid} gives the highest profit both before and after, so the firm keeps its price: this is the price rigidity the kinked demand curve explains.`,
      correct: `${mid} both before and after`,
      errors: [
        err(`${mid} before and ${hi} after`, 'Passed the rise in cost on in a higher price.', 'Rivals do not follow a rise, so the sales lost cost more than the higher margin brings in.', true),
        err(`${hi} both before and after`, 'Looked only at the margin per unit.', 'The highest price has the widest margin, but sales are far lower there.'),
        err(`${lo} both before and after`, 'Looked only at the units sold.', 'Rivals match a cut, so sales rise little while the margin on every unit falls.'),
        err(`${mid} before and ${lo} after`, 'Cut the price to win extra sales when the margin narrowed.', 'A cut narrows the margin further and rivals match it.'),
      ],
    });
  }),
  verify(q) {
    const prices = column(q, 0);
    const sales = column(q, 1);
    const [c1, c2] = rupeesIn(q.prompt.text) as [number, number];
    const best = (c: number) => bestAt(prices.map((p, i) => (p - c) * (sales[i] as number)));
    const a = best(c1);
    const b = best(c2);
    return a !== null && a === b && answerText(q) === `${rupees(prices[a] as number)} both before and after`;
  },
};

// ---------------------------------------------------------------- c7 medium: cartels in words

export const CARTEL_STATEMENTS: Statement[] = [
  {
    text: 'A cartel is a group of firms that explicitly agree to coordinate their activities.',
    truth: true,
    reason: 'The members agree explicitly on matters such as price and output, in order to act together.',
    mistake: 'Did not recognise an explicit agreement between firms as a cartel.',
    why: 'Explicit agreement is what defines a cartel.',
  },
  {
    text: 'Colluding firms act like a single monopoly and aim to maximise their joint profit.',
    truth: true,
    reason: 'They fix price and output together and share the profit, market or output as agreed.',
    mistake: 'Thought each member still aims at its own price.',
    why: 'The point of the agreement is the highest profit for the group.',
  },
  {
    text: 'Cartels are often formed in industries with a few firms of similar size.',
    truth: true,
    reason: 'A few similar firms find it easier to agree; a dominant firm among many small ones is more likely to lead on price.',
    mistake: 'Did not connect cartels with a few firms of similar size.',
    why: 'Similar firms have similar interests and can reach an agreement.',
  },
  {
    text: 'A cartel’s market power is greatest when the members stick to the agreement and demand for the product is inelastic.',
    truth: true,
    reason: 'Restricting output then raises the price sharply, and loyal members keep that output restricted.',
    mistake: 'Did not connect a cartel’s power with inelastic demand and loyal members.',
    why: 'Buyers who cannot do without the product pay the higher price.',
  },
  {
    text: 'Collusion and cartels are generally treated as legal, because they make markets more competitive.',
    truth: false,
    reason: 'Collusion is generally considered illegal, because it restricts trade and creates conditions close to monopoly.',
    mistake: 'Thought collusion helps competition.',
    why: 'A cartel reduces competition among its members.',
  },
  {
    text: 'Most cartels include every producer of the product.',
    truth: false,
    reason: 'Most cartels have only a subset of the producers in the market.',
    mistake: 'Thought a cartel must include all the producers.',
    why: 'Producers outside the agreement usually remain.',
  },
  {
    text: 'A cartel raises its members’ joint profit by expanding output as far as possible.',
    truth: false,
    reason: 'A cartel restricts output to keep the price high, as a monopoly does.',
    mistake: 'Thought a cartel gains by producing more.',
    why: 'Higher profit comes from the higher price that lower output brings.',
  },
  {
    text: 'Under a cartel, each member chooses its price without regard to the others.',
    truth: false,
    reason: 'Firms that choose alone are rivals; cartel members fix price or output together.',
    mistake: 'Took a cartel for ordinary rivalry.',
    why: 'Independent pricing is the opposite of collusion.',
  },
];

export const cartelStatementsTemplate = statementTemplate({
  name: 'cartel-statements',
  conceptId: 'c7',
  difficulty: 'medium',
  version: 3,
  leads: [() => 'Think about firms that collude.', (c) => `${c.who} reads about producers who agree on prices among themselves.`],
  statements: CARTEL_STATEMENTS,
  hints: ['A cartel behaves like one monopoly: it restricts output to hold the price up.'],
  keyTexts: ['A cartel raises its members’ joint profit by expanding output as far as possible.'],
});
