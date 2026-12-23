/**
 * E11 word templates: the two demand curves of a firm under monopolistic competition (c4), the features of
 * oligopoly (c5), the ways a few firms behave (c7), and the models of duopoly (c10).
 */
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import { builders, type Label, type Scene, type StatementBank } from './E24.builders';
import { count, err, mcqMeta, numericMcq, withRetries, answerText, type McqBody } from './E11.shared';

const { classify, pair, twoStatements } = builders('E11');

// ---------------------------------------------------------------- c4: the two demand curves

export const TWO_CURVES: StatementBank = {
  trues: [
    ['The perceived demand curve assumes that rivals keep their prices as they are', 'The firm imagines that it alone changes its price.'],
    ['The proportional demand curve shows sales when all firms change price together', 'It allows for what rivals do.'],
    ['The perceived demand curve is flatter than the proportional one', 'A firm that cuts alone expects to win its rivals’ buyers too.'],
    ['Price settles where the perceived and proportional demand curves cross', 'There the sales the firm expects are the sales it really gets.'],
    ['When all firms cut price together, each sells less than it had expected', 'Each moves along the proportional curve, not the perceived one.'],
  ],
  falses: [
    ['The proportional demand curve assumes that rivals keep their prices as they are', 'Swapped the two curves.', 'That is the assumption of the perceived demand curve.'],
    ['The perceived demand curve shows sales when every firm cuts its price', 'Swapped the two curves.', 'That is what the proportional demand curve shows.'],
    ['The perceived demand curve is steeper than the proportional one', 'Reversed the slopes.', 'A firm expects large sales from a cut that nobody follows, so the perceived curve is flatter.'],
    ['Entry of new firms shifts the proportional demand curve to the right', 'Reversed the effect of entry.', 'New firms take part of the market, so each firm’s curve shifts to the left.'],
    ['Both demand curves are horizontal lines at the market price', 'Used the demand curve of perfect competition.', 'Products differ, so both curves slope downward.'],
  ],
};
export const twoCurvesTemplate = twoStatements('two-demand-curves', 'c4', 'medium', 'the demand curves of a firm under monopolistic competition', 'One curve is what the firm expects when it acts alone. The other is what happens when all act.', TWO_CURVES);

// ---------------------------------------------------------------- c5: features of oligopoly

type Feature = 'few' | 'depend' | 'selling' | 'uncertain' | 'rigid';
const FEATURES: Record<Feature, Label> = {
  few: { name: 'Few firms', why: 'Few firms means that each one supplies a large part of the total output.' },
  depend: { name: 'Interdependence', why: 'Interdependence means that a decision of one firm makes the others change theirs.' },
  selling: { name: 'High selling costs', why: 'Selling costs are what the firms spend on advertising and promotion.' },
  uncertain: { name: 'Uncertain demand', why: 'Uncertain demand means that no firm can tell which demand curve it faces.' },
  rigid: { name: 'Rigid price', why: 'A rigid price is one that the firms leave unchanged for long periods.' },
};
const f = (is: Feature, near: Feature, text: string, because: string, not?: readonly Feature[]): Scene<Feature> => ({ text, is, near, because, ...(not ? { not } : {}) });
export const FEATURE_SCENES: Scene<Feature>[] = [
  f('few', 'depend', 'Three car makers supply almost nine out of ten cars sold in a country.', 'A handful of firms supply nearly all of the output.'),
  f('few', 'rigid', 'If one gas company stopped work, a quarter of the country’s supply would vanish.', 'Each firm is large because the firms are few.'),
  f('depend', 'uncertain', 'As soon as one airline adds flights on a route, the other two change their own timetables.', 'The decision of one firm has moved the others.'),
  f('depend', 'few', 'A tyre maker plans no change without asking how the other three makers will answer it.', 'Each firm must allow for the replies of its rivals.', ['uncertain']),
  f('selling', 'few', 'Four cold drink companies pay film stars to appear in their advertisements all the year round.', 'The firms spend heavily to push their own brands.'),
  f('selling', 'rigid', 'Two phone brands with much the same product fight for buyers through hoardings and sponsored matches.', 'The rivalry is through advertising and promotion.'),
  f('uncertain', 'depend', 'A cement firm cannot draw one definite demand curve, since its sales at any price keep shifting with what rivals do.', 'The curve the firm faces cannot be known for sure.', ['rigid']),
  f('uncertain', 'rigid', 'Forecasts of a firm’s sales at a new price differ widely, because nobody knows how rivals will reply.', 'Not knowing the replies makes demand uncertain.', ['depend']),
  f('rigid', 'uncertain', 'The price of a detergent has stayed the same for three years, though its costs have moved up and down.', 'The price does not move even when costs do.'),
  f('rigid', 'depend', 'No firm raises its price, for it would lose buyers, and none cuts it, for the cut would be copied.', 'With no gain either way, all firms hold the price.', ['uncertain']),
];
export const oligopolyFeatureTemplate = classify('feature-of-oligopoly', 'c5', 'easy', {
  ask: 'Which feature of oligopoly does this show?',
  labels: FEATURES,
  scenes: FEATURE_SCENES,
  hint: 'Is it about the number of firms, their replies to one another, advertising, not knowing, or a price that stays put?',
});

// ---------------------------------------------------------------- c7: how the few behave

type Conduct = 'cartel' | 'leader' | 'war' | 'advert';
const CONDUCT: Record<Conduct, Label> = {
  cartel: { name: 'A cartel', why: 'A cartel is an agreement in which firms fix price and output together.' },
  leader: { name: 'Price leadership', why: 'Under price leadership one firm sets its price and the others follow, with no joint decision.' },
  war: { name: 'A price war', why: 'In a price war rivals keep undercutting one another.' },
  advert: { name: 'Non-price competition', why: 'Non-price competition is rivalry through advertising, quality and service at an unchanged price.' },
};
const c = (is: Conduct, near: Conduct, text: string, because: string): Scene<Conduct> => ({ text, is, near, because });
export const CONDUCT_SCENES: Scene<Conduct>[] = [
  c('cartel', 'leader', 'Oil-exporting countries meet and settle how much each will pump, so that the price stays high.', 'Output is fixed jointly by agreement.'),
  c('cartel', 'leader', 'Five steel makers sign a pact on a common price and share the orders among themselves.', 'Price and output are fixed together.'),
  c('cartel', 'war', 'The firms in an industry act together as if they were one monopoly and divide the profit.', 'Acting as one monopoly for joint profit is what a cartel does.'),
  c('leader', 'cartel', 'The largest cement firm announces a new price, and within a week the smaller ones charge the same.', 'One firm leads and the others follow.'),
  c('leader', 'cartel', 'Without any meeting, three small paint makers copy each price change of the biggest maker.', 'They follow a leader and have made no joint decision.'),
  c('war', 'leader', 'One airline cuts its fare, a rival cuts further, and the first cuts again until both lose money.', 'Each keeps undercutting the other.'),
  c('war', 'advert', 'Two delivery apps lower their charges in turn, each trying to go below the other.', 'The rivalry is through repeated price cuts.'),
  c('advert', 'war', 'Two soap makers leave their prices alone but spend heavily on television advertisements.', 'They compete without touching the price.'),
  c('advert', 'leader', 'Rival refrigerator brands offer longer guarantees and quicker repairs at the same old prices.', 'Service is the weapon and price is unchanged.'),
];
export const conductTemplate = classify('how-the-few-behave', 'c7', 'easy', {
  ask: 'What does this describe?',
  labels: CONDUCT,
  scenes: CONDUCT_SCENES,
  hint: 'Have the firms agreed, is one being followed, are prices being cut in turn, or is price left alone?',
});

// ---------------------------------------------------------------- c10: models of duopoly

type Model = 'cournot' | 'stackelberg' | 'bertrand' | 'edgeworth' | 'collusive';
const MODELS: Record<Model, Label> = {
  cournot: { name: 'Cournot model', why: 'In the Cournot model each seller takes the rival’s output as fixed and chooses its own output.' },
  stackelberg: { name: 'Stackelberg model', why: 'In the Stackelberg model one seller leads, knowing how the other will follow.' },
  bertrand: { name: 'Bertrand model', why: 'In the Bertrand model the sellers choose price, and undercutting can go on until price equals cost.' },
  edgeworth: { name: 'Edgeworth model', why: 'In the Edgeworth model each seller expects the rival’s price to stay as it is, and no settled equilibrium is reached.' },
  collusive: { name: 'Collusive model', why: 'In the collusive model the sellers agree on price and output to get the highest joint profit.' },
};
const m = (is: Model, near: Model, text: string, because: string, not?: readonly Model[]): Scene<Model> => ({ text, is, near, because, ...(not ? { not } : {}) });
export const MODEL_SCENES: Scene<Model>[] = [
  m('cournot', 'stackelberg', 'Each of two spring-water sellers decides how much to bottle, believing that the other’s quantity will not change.', 'The rival’s output is taken as fixed.'),
  m('cournot', 'bertrand', 'Quantity is what each seller chooses, and both treat the quantity of the rival as given.', 'Output is the choice, and the rival’s output is taken as given.', ['stackelberg']),
  m('cournot', 'collusive', 'Acting alone, two sellers together end up supplying two-thirds of the competitive output.', 'Two-thirds of the competitive output is the Cournot result.', ['stackelberg', 'bertrand']),
  m('stackelberg', 'cournot', 'One seller works out how the other will respond, builds that into its own profit plan and moves first.', 'One seller has taken the rival’s response into account, and so leads.'),
  m('stackelberg', 'collusive', 'With no agreement between them, one of the two sellers becomes the leader and the other the follower.', 'A leader and a follower emerge without collusion.'),
  m('bertrand', 'cournot', 'Two sellers undercut each other little by little until the price is no higher than the cost of production.', 'Price is the weapon, and it can fall to cost.', ['edgeworth']),
  m('bertrand', 'edgeworth', 'It works like the Cournot model, except that sellers choose price and not output, and price can be driven down to cost.', 'Replacing output by price in the Cournot model gives this one.'),
  m('edgeworth', 'bertrand', 'Each seller believes the rival’s price will stay put, and the price keeps moving with no settled equilibrium.', 'A price that never settles marks out this model.'),
  m('edgeworth', 'cournot', 'This model of two sellers ends without any determinate equilibrium.', 'Only this model gives no determinate equilibrium.'),
  m('collusive', 'stackelberg', 'The two sellers jointly fix price and output so that their combined profit is as large as possible.', 'They act together for joint profit.'),
  m('collusive', 'cournot', 'The rivals form a cartel and behave as one monopolist would.', 'A cartel is collusion.'),
];
const MODEL_ASK = 'The market has two sellers.';
export const duopolyModelTemplate = classify('model-of-duopoly', 'c10', 'medium', {
  ask: 'Which model of duopoly is this?',
  labels: MODELS,
  scenes: MODEL_SCENES,
  hint: 'Is output chosen, or price? Does one seller lead? Do they agree? Does the price ever settle?',
});
export const duopolyPairTemplate = pair('two-models-of-duopoly', 'c10', 'complex', {
  ask: `${MODEL_ASK} Name the model in each case.`,
  labels: MODELS,
  scenes: MODEL_SCENES,
  hint: 'For each case ask what is chosen, output or price, and what is assumed about the rival.',
});
export const DUOPOLY_FACTS: StatementBank = {
  trues: [
    ['Duopoly is the simplest form of oligopoly', 'It has two sellers, the fewest an oligopoly can have.'],
    ['In the Cournot model each seller expects the rival’s output to stay the same', 'That belief is the heart of the model.'],
    ['In the Bertrand model price can fall until it equals the cost of production', 'Each seller keeps undercutting while there is a margin.'],
    ['The Stackelberg model has a leader and a follower', 'One seller allows for the other’s response and leads.'],
    ['The Edgeworth model has no determinate equilibrium', 'The price keeps moving and never settles.'],
    ['A cartel aims at the highest joint profit', 'The sellers act together like one monopoly.'],
  ],
  falses: [
    ['Duopoly is a market with two buyers', 'Read two buyers for two sellers.', 'Duopoly has two sellers.'],
    ['In the Bertrand model the sellers choose output and not price', 'Swapped Bertrand and Cournot.', 'Price is the choice in the Bertrand model.'],
    ['In the Cournot model the sellers agree to share the market', 'Took Cournot for collusion.', 'Each Cournot seller decides alone.'],
    ['The Stackelberg model needs a cartel between the two sellers', 'Took leadership for collusion.', 'The leader and the follower do not collude.'],
    ['In the Edgeworth model the price settles once and for all', 'Missed the result of the model.', 'No determinate equilibrium exists in it.'],
    ['Cournot sellers together supply more than the competitive output', 'Misplaced the Cournot output.', 'They supply two-thirds of the competitive output.'],
  ],
};
export const duopolyFactsTemplate = twoStatements('duopoly-two-statements', 'c10', 'complex', 'duopoly', 'Recall what each seller chooses and what it expects of the rival.', DUOPOLY_FACTS);

// ---------------------------------------------------------------- c10: the Cournot result in figures

const GOODS = [['mineral water', 'litres'], ['a rare herb', 'kg'], ['spring salt', 'kg'], ['river sand', 'tonnes'], ['a wild honey', 'jars']] as const;

export const cournotOutputTemplate: Template<McqQuestion> = {
  ...mcqMeta('cournot-output', 'c10', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const [good, unit] = rng.pick(GOODS);
    const full = rng.step(600, 9000, 60);
    const each = rng.pick([true, false]);
    const answer = each ? full / 3 : (2 * full) / 3;
    return numericMcq(rng, {
      prompt: {
        text: `Two sellers of ${good} behave as in the Cournot model. Under perfect competition the market would sell ${count(full)} ${unit} a day. ${each ? 'How much does each of the two sellers supply?' : 'How much do the two sellers supply together?'}`,
      },
      conventions: ['As in the Cournot model, the demand curve is a straight line, there is no cost of production, and the two sellers are alike.'],
      hints: ['Recall what share of the competitive output the two Cournot sellers supply between them.'],
      working: [
        { title: 'Total output', text: `2/3 of ${count(full)} = ${count((2 * full) / 3)} ${unit}` },
        { title: 'Each seller', text: `${count((2 * full) / 3)} ÷ 2 = ${count(full / 3)} ${unit}` },
      ],
      explanation: `Cournot sellers supply two-thirds of the competitive output: ${count((2 * full) / 3)} ${unit} in all, which is ${count(full / 3)} ${unit} each.`,
      answer,
      errors: each
        ? [
            err((2 * full) / 3, 'Gave the output of both sellers together.', 'The question asks for one seller, which is half of that.', true),
            err(full / 2, 'Shared the competitive output equally.', 'Two Cournot sellers supply less than the competitive output.'),
            err(full / 4, 'Shared the monopoly output equally.', 'Half the competitive output is the monopoly output. Cournot sellers do not act as one monopoly.'),
          ]
        : [
            err(full / 2, 'Gave the monopoly output.', 'A single seller would supply half. Two rivals supply more.', true),
            err(full / 3, 'Gave the output of one seller.', 'The question asks for both sellers together.'),
            err(full, 'Gave the competitive output.', 'Two sellers restrict output below the competitive level.'),
          ],
      format: { dp: 0, text: (n: number) => `${count(n)} ${unit}`, roundingNote: 'Quantities are rounded to the nearest whole number.' },
    });
  }, 40),
  verify(q) {
    const full = Number((/would sell ([\d,]+)/.exec(q.prompt.text)?.[1] ?? '').replace(/,/g, ''));
    const want = /does each of/.test(q.prompt.text) ? full / 3 : full - full / 3;
    return Number(answerText(q).replace(/[^\d]/g, '')) === Math.round(want);
  },
};
