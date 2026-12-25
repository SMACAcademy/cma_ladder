/** V34 figure templates on debt and beta: asset, equity and debt beta, tax, peers, buy-backs and the debt behind a beta. */
import type { Template } from '../api';
import { afterBuyBack, assetBeta, equityBeta, gearingBehind } from '@/engine/investment/gearedBeta';
import {
  LASTING, LETTERS, MARKET, MIXES, PERCENT, RATIO, SAFE, at, bare, cr, err, figureTemplate, grab, hundredths, keyed, neat, peersTable, percents, pickListed, rate,
  readPeers, taxOf, tidy, twoMarks,
} from './V34.shared';

const TAXES = [20, 25, 30] as const;

// ---------------------------------------------------------------- c1, c2: one firm

const plain = figureTemplate({
  id: 'V34.asset-beta-without-tax',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RATIO,
  build(rng) {
    const [d, e] = rng.pick(MIXES);
    const [be, bd] = [rng.pick([1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.8]), rng.pick([0.1, 0.2, 0.3])];
    const v = d + e;
    const answer = assetBeta(be, { debt: d, equity: e, debtBeta: bd });
    return {
      text: `${pickListed(rng)} has shares worth ${cr(e)} and debt worth ${cr(d)}. The beta of the shares is ${be}, that of the debt ${bd}. There is no tax. What is the beta of the assets of the firm?`,
      hints: ['Shareholders and lenders together own the whole firm.', 'Weigh each beta by its value.'],
      working: [
        { title: 'Value of the firm', text: `${e} + ${d} = ${v}` },
        { title: 'Asset beta', text: `${be} × ${e} ÷ ${v} + ${bd} × ${d} ÷ ${v} = ${bare(answer)}` },
      ],
      explanation: 'All claims on a firm together carry the risk of its business. So the asset beta lies between the two others.',
      answer,
      errors: keyed(rng, [
        err(be + (bd * d) / e, 'Added the debt to the full beta of the shares.', 'The shares are only a part of the firm, so their beta counts in part too.'),
        err((be * d + bd * e) / v, 'Exchanged the weights.', 'The beta of the shares goes with the value of the shares.'),
        err((be * e) / v, 'Left out the beta of the debt.', `It is ${bd} here and not nil.`),
        err((be + bd) / 2, 'Took the plain average.', 'Shares and debt do not have the same value.'),
        err(be * (1 + d / e), 'Multiplied by the debt instead of taking it out.', 'The asset beta lies below the beta of the shares.'),
      ].filter((x) => d !== e || x.mistake !== 'Took the plain average.')),
    };
  },
  check: (q) => {
    const [e, d] = [grab(q, /shares worth ₹ (\d+) crore/), grab(q, /debt worth ₹ (\d+) crore/)];
    return (grab(q, /shares is ([\d.]+), that/) * e + grab(q, /debt ([\d.]+)\. There/) * d) / (e + d);
  },
});

const taxed = figureTemplate({
  id: 'V34.equity-beta-with-tax',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RATIO,
  build(rng) {
    const [d, e] = rng.pick(MIXES);
    const t = rng.pick(TAXES);
    const bu = rng.pick([0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.2]);
    const [k, x] = [1 - t / 100, d / e];
    const answer = equityBeta(bu, { debt: d, equity: e, tax: t / 100 });
    return {
      text: `The business of ${pickListed(rng)} has an asset beta of ${bu}. The firm has debt of ${cr(d)} and equity of ${cr(e)}. The tax rate is ${t}%. What is the beta of its shares?`,
      conventions: [LASTING, MARKET],
      hints: ['Debt makes the shares riskier than the business.', 'Interest saves tax, so debt counts only in part.'],
      working: [
        { title: 'Debt after tax ÷ equity', text: `${d} × (1 − ${t / 100}) ÷ ${e} = ${bare(k * x)}` },
        { title: 'Equity beta', text: `${bu} × (1 + ${bare(k * x)}) = ${bare(answer)}` },
      ],
      explanation: 'The lenders bear no market risk here, so the shareholders carry all of it on a smaller sum.',
      answer,
      errors: keyed(rng, [
        err(bu * (1 + x), 'Left out the tax.', `The state bears ${t}% of the interest, so debt adds less risk.`),
        err(bu * (1 + (t / 100) * x), 'Used the tax rate in place of 1 − tax rate.', `Debt counts with ${bare(k)} of its value.`),
        err(bu + k * x, 'Added the ratio of debt to the beta.', 'The asset beta is multiplied by 1 + the ratio.'),
        err(bu * (1 + (k * d) / (d + e)), 'Divided the debt by the whole value.', 'The formula takes debt ÷ equity.'),
        err(bu / (1 + k * x), 'Divided instead of multiplying.', 'With debt, the beta of the shares is higher than the asset beta.'),
        err(bu * k * (1 + x), 'Took the tax off the whole.', 'Tax touches the debt only.'),
      ]),
    };
  },
  check: (q) => {
    const [bu, d, e] = [grab(q, /asset beta of ([\d.]+)\. /), grab(q, /debt of ₹ (\d+) crore/), grab(q, /equity of ₹ (\d+) crore/)];
    return (bu * (e + d - d * taxOf(q))) / e;
  },
});

const risky = figureTemplate({
  id: 'V34.asset-beta-with-tax-and-risky-debt',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RATIO,
  build(rng) {
    const [d, e] = rng.pick(MIXES);
    const t = rng.pick(TAXES);
    const [be, bd] = [rng.pick([1.2, 1.3, 1.4, 1.5, 1.6, 1.8, 2]), rng.pick([0.15, 0.2, 0.25, 0.3])];
    const k = 1 - t / 100;
    const net = tidy(d * k);
    const answer = assetBeta(be, { debt: d, equity: e, tax: t / 100, debtBeta: bd });
    return {
      text: `${pickListed(rng)} has a weak rating, so its lenders bear some market risk. The equity is worth ${cr(e)} and has a beta of ${be}. The debt is worth ${cr(d)} and has a beta of ${bd}. The tax rate is ${t}%. What is the asset beta?`,
      conventions: ['The debt is a lasting sum, and interest saves tax.', MARKET],
      hints: ['Count the debt after tax, above and below the line.'],
      working: [
        { title: 'Debt after tax', text: `${d} × (1 − ${t / 100}) = ${bare(net)}` },
        { title: 'Asset beta', text: `(${be} × ${e} + ${bd} × ${bare(net)}) ÷ (${e} + ${bare(net)}) = ${bare(answer)}` },
      ],
      explanation: 'The formula for debt without risk leaves out the second term. For a firm with a weak rating this makes the asset beta too low.',
      answer,
      errors: keyed(rng, [
        err((be * e + (bd * d * t) / 100) / (e + (d * t) / 100), 'Used the tax rate in place of 1 − tax rate.', `Debt counts with ${bare(k)} of its value.`),
        err((be * e) / (e + net), 'Took the debt as free of risk.', `Its beta is ${bd} here.`),
        err((be * e + bd * d) / (e + d), 'Left out the tax.', 'Interest saves tax, so the debt counts after tax.'),
        err((be * e + bd * net) / (e + d), 'Took tax off above the line only.', 'The same sum of debt stands above and below the line.'),
        err((be * e + bd * d) / (e + net), 'Took tax off below the line only.', 'The same sum of debt stands above and below the line.'),
      ]),
    };
  },
  check: (q) => {
    const [e, be, d, bd] = [grab(q, /equity is worth ₹ (\d+)/), grab(q, /has a beta of ([\d.]+)\. The debt/), grab(q, /debt is worth ₹ (\d+)/), grab(q, /has a beta of ([\d.]+)\. The tax/)];
    const n = d * (1 - taxOf(q));
    return be * (e / (e + n)) + bd * (n / (e + n));
  },
});

// ---------------------------------------------------------------- c3: comparable firms

const TRADES = ['cold stores', 'budget hotels', 'cable television', 'glass bottles', 'diagnostic centres', 'school buses', 'solar pumps', 'toy making'] as const;

const cleared = figureTemplate({
  id: 'V34.debt-free-beta-of-a-peer',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RATIO,
  build(rng) {
    const [d, e] = rng.pick(MIXES);
    const t = rng.pick(TAXES);
    const be = rng.pick([1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8]);
    const [k, x] = [1 - t / 100, d / e];
    const answer = assetBeta(be, { debt: d, equity: e, tax: t / 100 });
    return {
      text: `A family firm plans to enter ${rng.pick(TRADES)}. The only listed firm of this trade has an equity beta of ${be}, equity of ${cr(e)} and debt of ${cr(d)}. The tax rate is ${t}%. What beta does the trade have without debt?`,
      conventions: [LASTING, MARKET],
      hints: ['The equity beta holds the risk of the business and that of the debt.', 'Take the effect of the debt out.'],
      working: [
        { title: 'Effect of the debt', text: `1 + (1 − ${t / 100}) × ${d} ÷ ${e} = ${bare(1 + k * x)}` },
        { title: 'Beta without debt', text: `${be} ÷ ${bare(1 + k * x)} = ${bare(answer)}` },
      ],
      explanation: 'This asset beta belongs to the trade. It can be used for any firm that enters it, whatever its own debt.',
      answer,
      errors: keyed(rng, [
        err(be / (1 + (t / 100) * x), 'Used the tax rate in place of 1 − tax rate.', `Debt counts with ${bare(k)} of its value.`),
        err(be / (1 + x), 'Left out the tax.', 'Interest saves tax, so debt adds less risk than this.'),
        err(be * (1 + k * x), 'Multiplied instead of dividing.', 'Without debt, the beta is lower.'),
        err(be / (1 + (k * d) / (d + e)), 'Divided the debt by the whole value.', 'The formula takes debt ÷ equity.'),
        err(be * k, 'Took the tax off the beta.', 'Tax touches the debt only.'),
      ]),
    };
  },
  check: (q) => {
    const [be, e, d] = [grab(q, /equity beta of ([\d.]+), equity/), grab(q, /equity of ₹ (\d+)/), grab(q, /debt of ₹ (\d+)/)];
    return (be * e) / (e + d * (1 - taxOf(q)));
  },
});

const regeared = figureTemplate({
  id: 'V34.peer-beta-to-project-beta',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RATIO,
  build(rng) {
    const [d, e] = rng.pick(MIXES);
    const [pd, pe] = rng.pick([[1, 4], [1, 3], [1, 2], [2, 3], [1, 1], [3, 2]] as const);
    const t = rng.pick(TAXES);
    const k = 1 - t / 100;
    const be = rng.pick([1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.8]);
    const mix = { debt: d, equity: e, tax: t / 100 };
    const own = { debt: pd, equity: pe, tax: t / 100 };
    const bu = assetBeta(be, mix);
    const answer = equityBeta(bu, own);
    if (Math.abs(answer - be) < 0.06) return null;
    return {
      text: `A listed firm in ${rng.pick(TRADES)} has an equity beta of ${be}, debt of ${cr(d)} and equity of ${cr(e)}. ${pickListed(rng)} plans a project in the same trade and will hold debt and equity as ${pd} : ${pe} for it. The tax rate is ${t}% for both. Which equity beta fits the project?`,
      conventions: [LASTING, 'Keep at least four decimals on the way.'],
      hints: ['First take the debt of the listed firm out.', 'Then put the debt of the project in.'],
      working: [
        { title: 'Asset beta of the trade', text: `${be} ÷ (1 + ${bare(k)} × ${d} ÷ ${e}) = ${bare(bu)}` },
        { title: 'Equity beta of the project', text: `${bare(bu)} × (1 + ${bare(k)} × ${pd} ÷ ${pe}) = ${bare(answer)}` },
      ],
      explanation: `The project has ${pd / pe > d / e ? 'more' : 'less'} debt beside its equity than the listed firm, so its equity beta is ${pd / pe > d / e ? 'higher' : 'lower'}.`,
      answer,
      errors: keyed(rng, [
        err(be * (1 + (k * pd) / pe), 'Added the debt of the project without taking out that of the listed firm.', 'The debt of the listed firm is in its equity beta already.'),
        err(bu, 'Stopped at the asset beta.', 'The project has debt too, and its shareholders bear the added risk.'),
        err(equityBeta(assetBeta(be, { debt: d, equity: e }), { debt: pd, equity: pe }), 'Left out the tax.', 'Debt counts with 1 − tax rate, both ways.'),
        err(bu * (1 + (k * pd) / (pd + pe)), 'Divided the debt of the project by its whole value.', 'The formula takes debt ÷ equity.'),
        err(be, 'Used the equity beta of the listed firm.', 'It fits only a project with the same mix of debt and equity.'),
      ]),
    };
  },
  check: (q) => {
    const [be, d, e] = [grab(q, /equity beta of ([\d.]+), debt/), grab(q, /debt of ₹ (\d+)/), grab(q, /equity of ₹ (\d+)/)];
    const m = /equity as (\d) : (\d)/.exec(q.prompt.text);
    const k = 1 - taxOf(q);
    return ((be * e) / (e + k * d)) * (1 + (k * Number(m?.[1])) / Number(m?.[2]));
  },
});

const three = figureTemplate({
  id: 'V34.project-beta-from-three-peers',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RATIO,
  build(rng) {
    const t = rng.pick([20, 25]);
    const k = 1 - t / 100;
    const base = rng.pick([0.7, 0.8, 0.9, 1]);
    const us = rng.shuffle([base - 0.1, base, base + rng.pick([0.1, 0.2])]).map(tidy);
    const mixes = rng.shuffle([[20, 100], [40, 100], [40, 80], [60, 100], [80, 100], [60, 60], [60, 50], [80, 50]] as const);
    const peers = us.map((u, i) => {
      const [debt, equity] = mixes[i as 0] as readonly [number, number];
      return { name: `Peer ${LETTERS[i as 0]}`, beta: equityBeta(u, { debt, equity, tax: t / 100 }), debt, equity };
    });
    if (!hundredths(...peers.map((p) => p.beta))) return null;
    const [pd, pe] = rng.pick([[1, 4], [1, 2], [2, 3], [1, 1]] as const);
    const mean = us.reduce((a, b) => a + b, 0) / 3;
    const own = { debt: pd, equity: pe, tax: t / 100 };
    const answer = equityBeta(mean, own);
    const raw = peers.reduce((a, p) => a + p.beta, 0) / 3;
    if (Math.abs(answer - raw) < 0.05) return null;
    return {
      text: `A firm plans to start ${rng.pick(['a chain of gyms', 'a line of ferries', 'a set of car parks', 'a chain of bakeries', 'a fleet of ambulances'])}. Three listed firms work in this trade alone. The project will hold debt and equity as ${pd} : ${pe}. The tax rate is ${t}%. Which equity beta fits the project, if the plain average of the three debt-free betas is used?`,
      tables: [peersTable(peers)],
      conventions: [LASTING],
      hints: ['Clear each peer of its own debt before you take the average.', 'Then put the debt of the project in.'],
      working: [
        ...peers.map((p, i) => ({ title: `${p.name} without debt`, text: `${p.beta} ÷ (1 + ${k} × ${p.debt} ÷ ${p.equity}) = ${bare(at(us, i))}` })),
        { title: 'Average', text: `(${us.map((u) => bare(u)).join(' + ')}) ÷ 3 = ${bare(mean)}` },
        { title: 'With the debt of the project', text: `${bare(mean)} × (1 + ${k} × ${pd} ÷ ${pe}) = ${bare(answer)}` },
      ],
      explanation: 'The three equity betas differ mostly through debt. Without it, they lie close together, as the trade is the same.',
      answer,
      errors: keyed(rng, [
        err(equityBeta(raw, own), 'Averaged the equity betas and added the debt of the project.', 'The debt of the peers was never taken out.'),
        err(mean, 'Stopped at the average without debt.', 'The project has debt too.'),
        err(raw, 'Took the average of the equity betas.', 'They hold the debt of the peers and not that of the project.'),
        err((peers.reduce((a, p) => a + assetBeta(p.beta, p), 0) / 3) * (1 + pd / pe), 'Left out the tax.', 'Debt counts with 1 − tax rate, both ways.'),
        err(mean * (1 + (k * pd) / (pd + pe)), 'Divided the debt of the project by its whole value.', 'The formula takes debt ÷ equity.'),
      ]),
    };
  },
  check: (q) => {
    const k = 1 - taxOf(q);
    const m = /equity as (\d) : (\d)/.exec(q.prompt.text);
    const u = readPeers(q).map((p) => (p.beta * p.equity) / (p.equity + k * p.debt));
    return (u.reduce((a, b) => a + b, 0) / u.length) * (1 + (k * Number(m?.[1])) / Number(m?.[2]));
  },
});

// ---------------------------------------------------------------- c5: a change in debt

const bought = figureTemplate({
  id: 'V34.equity-beta-after-a-buy-back',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RATIO,
  build(rng) {
    const [d, e] = rng.pick([[20, 80], [40, 100], [30, 90], [20, 100], [50, 150], [40, 120], [30, 120]] as const);
    const b = rng.pick([10, 20, 25, 30, 40]);
    const be = rng.pick([1, 1.1, 1.2, 1.25, 1.3, 1.4, 1.5]);
    const bu = assetBeta(be, { debt: d, equity: e });
    const answer = equityBeta(bu, { debt: d + b, equity: e - b });
    return {
      text: `${pickListed(rng)} has equity of ${cr(e)} with a beta of ${be}, and debt of ${cr(d)}. It borrows a further ${cr(b)} and buys back shares at a fair price with the money. There is no tax. What is the beta of the shares afterwards?`,
      conventions: [SAFE, MARKET],
      hints: ['The business does not change, and neither does its beta.', 'Equity falls by the sum that is paid out.'],
      working: [
        { title: 'Asset beta', text: `${be} × ${e} ÷ ${e + d} = ${bare(bu)}` },
        { title: 'After the buy-back', text: `Debt ${d + b}, equity ${e - b}` },
        { title: 'New equity beta', text: `${bare(bu)} × ${e + d} ÷ ${e - b} = ${bare(answer)}` },
      ],
      explanation: 'The same market risk is now carried by a smaller sum of equity. The holders are asked to bear more, and require more.',
      answer,
      errors: keyed(rng, [
        err(be * (1 + (d + b) / (e - b)), 'Put the new debt on top of the old equity beta.', 'The old debt is in that beta already. Go back to the asset beta first.'),
        err(bu * (1 + (d + b) / e), 'Left the equity as it was.', `The shares bought back take ${cr(b)} away.`),
        err(bu * (1 + (d + b) / (e - b - d)), 'Took all of the debt off the equity.', `Only the new ${cr(b)} buys shares back. The old debt was there before.`),
        err(be * (1 + b / e), 'Added new debt ÷ old equity.', 'Both the debt and the equity change.'),
        err(bu * (1 + b / (e - b)), 'Forgot the old debt.', `The firm still owes the first ${cr(d)}.`),
        err(bu, 'Gave the asset beta.', 'The question asks for the beta of the shares.'),
      ]),
    };
  },
  check: (q) => {
    const [e, be, d, b] = [grab(q, /equity of ₹ (\d+)/), grab(q, /with a beta of ([\d.]+), and/), grab(q, /debt of ₹ (\d+)/), grab(q, /further ₹ (\d+)/)];
    return (e + d - (d + b) > 0 ? be * e : NaN) / (e - b);
  },
});

const behind = figureTemplate({
  id: 'V34.debt-behind-a-beta',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RATIO,
  build(rng) {
    const t = rng.pick(TAXES);
    const k = 1 - t / 100;
    const bu = rng.pick([0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.2, 1.25]);
    const x = rng.pick([0.25, 0.4, 0.5, 0.6, 0.75, 0.8, 1, 1.2]);
    const be = tidy(bu * (1 + k * x));
    if (!hundredths(be)) return null;
    const answer = gearingBehind(bu, be, t / 100);
    return {
      text: `${pickListed(rng)} has no debt and a beta of ${bu}. The board wants to borrow, but the beta of the shares may not go above ${be}. The tax rate is ${t}%. Up to which ratio of debt to equity can the firm go?`,
      conventions: [LASTING, MARKET],
      hints: ['By what part may the beta rise?', 'Debt counts with 1 − tax rate.'],
      working: [
        { title: 'Growth allowed', text: `${be} ÷ ${bu} − 1 = ${bare(be / bu - 1)}` },
        { title: 'Debt ÷ equity', text: `${bare(be / bu - 1)} ÷ (1 − ${t / 100}) = ${bare(answer)}` },
      ],
      explanation: `With ${bare(answer)} of debt for each rupee of equity, the beta of the shares reaches ${be}.`,
      answer,
      errors: keyed(rng, [
        err((be / bu - 1) / (t / 100), 'Divided by the tax rate.', 'Debt counts with 1 − tax rate.'),
        err(be / bu - 1, 'Left out the tax.', 'As interest saves tax, more debt fits in.'),
        err(answer / (1 + answer), 'Gave debt ÷ whole value.', 'The question asks for debt ÷ equity.'),
        err(be / bu / k, 'Forgot to take 1 off.', 'Only the growth of the beta comes from debt.'),
        err((be / bu - 1) * k, 'Multiplied by 1 − tax rate.', 'The step has to be turned round, so divide.'),
        err((be - bu) / k, 'Took the difference of the betas.', 'The growth is counted as a part of the asset beta.'),
      ]),
    };
  },
  check: (q) => (grab(q, /not go above ([\d.]+\d|\d)\. /) - grab(q, /a beta of ([\d.]+\d|\d)\. /)) / grab(q, /a beta of ([\d.]+\d|\d)\. /) / (1 - taxOf(q)),
});

const recast = figureTemplate({
  id: 'V34.beta-after-a-buy-back-with-tax',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RATIO,
  build(rng) {
    const t = rng.pick(TAXES);
    const v = rng.pick([100, 120, 150, 180, 200, 240, 250]);
    const d = tidy(v * rng.pick([0.2, 0.25, 0.3, 0.4, 0.5]));
    const bu = rng.pick([0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.2]);
    const now = afterBuyBack(v, bu, d, t / 100);
    const k = 1 - t / 100;
    if (!neat(d, now.value)) return null;
    return {
      text: `${pickListed(rng)} has no debt. Its shares are worth ${cr(v)} and have a beta of ${bu}. It borrows ${cr(d)} for good and buys back shares with the whole sum. The tax rate is ${t}%, and the market adds the value of the tax saved to the shares. What is the beta of the shares afterwards?`,
      conventions: ['Value of the tax saved = tax rate × lasting debt.', SAFE],
      hints: ['What is the firm worth after the step?', 'What is left for the shareholders once the debt is taken off?'],
      working: [
        { title: 'Value of the firm', text: `${v} + ${t / 100} × ${bare(d)} = ${bare(now.value)}` },
        { title: 'Value of the equity', text: `${bare(now.value)} − ${bare(d)} = ${bare(now.equity)}` },
        { title: 'Equity beta', text: `${bu} × (1 + ${bare(k)} × ${bare(d)} ÷ ${bare(now.equity)}) = ${bare(now.beta)}` },
      ],
      explanation: `A test: ${bu} × ${v} ÷ ${bare(now.equity)} gives the same. The tax saving is as safe as the debt, so all the risk of the business stays with the shares.`,
      answer: now.beta,
      errors: keyed(rng, [
        err(bu * (1 + (k * d) / (v - d)), 'Left the value of the tax saving out of the equity.', `It adds ${cr(tidy((t / 100) * d))} to the shares.`),
        err(bu * (1 + (k * d) / v), 'Left the equity at its old value.', `The shares bought back take ${cr(d)} away.`),
        err(bu * (1 + d / now.equity), 'Left the tax out of the formula.', 'Debt counts with 1 − tax rate.'),
        err(bu * (1 + (k * d) / now.value), 'Divided the debt by the whole value.', 'The formula takes debt ÷ equity.'),
        err(bu * (1 + d / (v - d)), 'Left out tax altogether.', 'It raises the value of the shares and lowers the weight of the debt.'),
      ]),
    };
  },
  check: (q) => {
    const [v, bu, d] = [grab(q, /worth ₹ (\d+)/), grab(q, /have a beta of ([\d.]+\d|\d)\. /), grab(q, /borrows ₹ ([\d.]+) crore/)];
    return (bu * v) / (v - d * (1 - taxOf(q)));
  },
});

const dearer = figureTemplate({
  id: 'V34.equity-rate-after-more-debt',
  conceptId: 'c5',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const [f, p] = [rng.pick([5, 6, 7]), rng.pick([5, 6, 7, 8])];
    const be = rng.pick([1.1, 1.2, 1.3, 1.4, 1.5]);
    const t = rng.pick(TAXES);
    const k = 1 - t / 100;
    const [x1, x2] = [rng.pick([0.2, 0.25, 0.4, 0.5]), rng.pick([0.6, 0.75, 0.8, 1, 1.2])];
    const ke = tidy(f + be * p);
    const bu = be / (1 + k * x1);
    const b2 = tidy(bu * (1 + k * x2));
    const answer = tidy(f + b2 * p);
    if (!neat(ke)) return null;
    return {
      text: `The shareholders of ${pickListed(rng)} require ${rate(ke)} at the present ratio of debt to equity of ${x1}. The firm will raise the ratio to ${x2} for good. The risk-free rate is ${f}%, and the market is expected to beat it by ${p} points. The tax rate is ${t}%. What will the shareholders require afterwards?`,
      conventions: [LASTING, 'The capital asset pricing model holds. Keep at least four decimals on the way.'],
      hints: ['Which beta stands behind the rate of today?', 'Take the old debt out before you put the new debt in.'],
      working: [
        { title: 'Equity beta today', text: `(${bare(ke)} − ${f}) ÷ ${p} = ${be}` },
        { title: 'Asset beta', text: `${be} ÷ (1 + ${bare(k)} × ${x1}) = ${bare(bu)}` },
        { title: 'New equity beta', text: `${bare(bu)} × (1 + ${bare(k)} × ${x2}) = ${bare(b2)}` },
        { title: 'New rate', text: `${f}% + ${bare(b2)} × ${p}% = ${rate(answer)}` },
      ],
      explanation: 'More debt is no free gain for shareholders. The higher return that they can expect is the pay for a higher beta.',
      answer,
      errors: keyed(rng, [
        err(f + be * (1 + k * x2) * p, 'Put the new debt on top of the old equity beta.', 'The old debt is in that beta already.'),
        err(f + bu * p, 'Gave the rate without debt.', 'The firm will have more debt and not less.'),
        err(f + ((be * (1 + (t * x2) / 100)) / (1 + (t * x1) / 100)) * p, 'Used the tax rate in place of 1 − tax rate.', `Debt counts with ${bare(k)} of its value.`),
        err(f + ((be * (1 + x2)) / (1 + x1)) * p, 'Left out the tax.', 'Debt counts with 1 − tax rate, both ways.'),
        err((ke * (1 + k * x2)) / (1 + k * x1), 'Scaled the whole rate with the debt.', 'Only the part above the risk-free rate is pay for risk.'),
        err(f + be * (1 + k * (x2 - x1)) * p, 'Added only the new part of the debt to the old equity beta.', 'The formula starts from the asset beta.'),
      ]),
    };
  },
  check: (q) => {
    const [ke, f] = [at(percents(q), 0), grab(q, /risk-free rate is (\d+)%/)];
    const [a, b] = [grab(q, /equity of ([\d.]+\d|\d)\. The/), grab(q, /ratio to ([\d.]+\d|\d) for/)];
    const k = 1 - taxOf(q);
    return f + ((ke - f) * (1 + k * b)) / (1 + k * a);
  },
});

export const gearTemplates: Template[] = [plain, taxed, risky, cleared, regeared, three, bought, behind, recast, dearer].map((t) => twoMarks(t));
