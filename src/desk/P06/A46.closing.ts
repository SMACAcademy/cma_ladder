/** A46.d1 and A46.d2: the closing accounts of a firm, with items settled with partners, and with an insolvent partner. */
import { capitalBasis, realisationResult, settleInsolvency } from '@/engine/accounting/dissolution';
import { ratioText, shareOut } from '@/engine/accounting/partnership';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import {
  RATIOS3, account, after, agrees, asked, at, balanceSheet, clean, grab, inr, listed, money, num, only, part, partnersAccount, people, pickFirm, r2, ratioIn, row, sheetFigure, step, sum, unitsFor, type Entry,
} from './A46.kit';

const unitOf = unitsFor('A46');

// ---------------------------------------------------------------- d1

function buildPartners(rng: Rng): DeskSheet | null {
  const ratio = [...rng.pick(RATIOS3)] as number[];
  const names = people(rng, 3) as [string, string, string];
  const [a, b, c] = names;
  const capital = [rng.step(1_60_000, 2_40_000, 10_000), rng.step(1_20_000, 1_80_000, 10_000), rng.step(80_000, 1_40_000, 10_000)];
  const reserve = sum(ratio) * rng.step(3000, 7000, 1000);
  const [creditors, bills, loan] = [rng.step(60_000, 1_00_000, 10_000), rng.step(15_000, 30_000, 1000), rng.step(20_000, 50_000, 5000)];
  const [bank, debtors, stock, investments] = [rng.step(15_000, 35_000, 1000), rng.step(80_000, 1_20_000, 5000), rng.step(70_000, 1_10_000, 5000), rng.step(30_000, 60_000, 5000)];
  const provision = rng.step(3000, 8000, 1000);
  const machinery = sum(capital) + reserve + creditors + bills + loan - bank - (debtors - provision) - stock - investments;
  const pct = rng.pick([5, 10]);
  const [invValue, scrap, fee] = [investments - rng.step(2000, 8000, 1000), rng.step(2000, 6000, 500), rng.step(9000, 14_000, 500)];
  const spent = fee - rng.step(1500, 5000, 500);
  const paid = (creditors * (100 - pct)) / 100;
  const want = -sum(ratio) * rng.step(4000, 9000, 500);
  // The money for the three assets is set so that the loss divides evenly.
  const got = want + (debtors + stock + investments + machinery) + paid + bills + fee - provision - creditors - bills - scrap - invValue;
  const debtorsGot = debtors - rng.step(6000, 16_000, 1000);
  const stockGot = stock - rng.step(4000, 14_000, 1000);
  const machineGot = got - debtorsGot - stockGot;
  const assets = debtors + stock + investments + machinery;
  const loss = -realisationResult({ assets, provisions: provision, liabilities: creditors + bills, received: got + scrap, takenOver: invValue, paid, assumed: bills, expenses: fee });
  const [res, bad] = [shareOut(reserve, ratio), shareOut(loss, ratio)];
  const pay = [
    at(capital, 0) + at(res, 0) - at(bad, 0) - invValue,
    at(capital, 1) + at(res, 1) - at(bad, 1) + bills,
    at(capital, 2) + at(res, 2) - at(bad, 2) + fee - spent,
  ];
  if (!clean(loss, ...res, ...bad, ...pay, paid, machineGot) || machinery < 1_00_000 || machineGot < machinery * 0.6 || machineGot > machinery * 1.1) return null;
  const bankTotal = bank + got + scrap;
  if (Math.abs(bankTotal - paid - spent - loan - sum(pay)) > 1e-6) return null;
  const claim = (i: number, o: Record<string, number>) => at(capital, i) + at(res, i) - part(o.loss ?? 0, ratio, i);

  return {
    prompt: {
      text: `${listed(names)} are partners in ${pickFirm(rng)} and share profits ${ratioText(ratio)}. They dissolve the firm on 31 March 2026. The balance sheet of that day is given below.\n- ${a} takes over the investments at ${inr(invValue)}.\n- ${b} will pay the bills payable from private money.\n- Machinery brings ${inr(machineGot)}, stock ${inr(stockGot)} and debtors ${inr(debtorsGot)}.\n- The creditors are paid at a discount of ${pct}%.\n- Old tools that are not in the books are sold for ${inr(scrap)}.\n- ${c} looks after the realisation and bears its expenses for a fixed sum of ${inr(fee)}. The expenses are ${inr(spent)}, and the firm pays them from the bank.\n\nPrepare (a) the Realisation Account, (b) the partners’ capital accounts and (c) the Bank Account.`,
      tables: [asked(balanceSheet('Balance sheet on 31 March 2026', [['Creditors', creditors], ['Bills payable', bills], [`Loan from ${a}`, loan], ['General reserve', reserve], ...names.map((n, x): [string, number] => [`Capital: ${n}`, at(capital, x)])], [['Bank', bank], [`Debtors ${num(debtors)} less provision ${num(provision)}`, debtors - provision], ['Stock', stock], ['Investments', investments], ['Machinery', machinery]]))],
    },
    conventions: ['Capitals fluctuate. All partners are solvent.', 'All payments and receipts of the firm pass through the bank.'],
    checkpoints: [
      money('loss', 'Loss on realisation', loss, 'Debtors go in at the full amount, and the provision on the other side. The expenses are the fixed sum.'),
      money('first', `Final payment to ${a}, without the loan`, at(pay, 0), 'Investments taken over are a part of the payment.', (o) => claim(0, o) - invValue),
      money('second', `Final payment to ${b}`, at(pay, 1), 'A debt of the firm paid by a partner adds to the claim.', (o) => claim(1, o) + bills),
      money('third', `Final payment to ${c}`, at(pay, 2), 'The fixed sum is credited, and what the firm paid for this partner is debited.', (o) => claim(2, o) + fee - spent),
      money('bank', 'Total of the Bank Account', bankTotal, 'The opening balance and all the money received.'),
    ],
    answer: [
      {
        text: '**(a)**',
        tables: [account('Realisation Account', ['₹'], [
          ['To Debtors', debtors], ['To Stock', stock], ['To Investments', investments], ['To Machinery', machinery], ['To Bank, creditors', paid], [`To Capital: ${b}, bills payable`, bills], [`To Capital: ${c}, fixed sum`, fee],
        ], [
          ['By Provision for doubtful debts', provision], ['By Creditors', creditors], ['By Bills payable', bills], [`By Capital: ${a}, investments`, invValue], ['By Bank, machinery', machineGot], ['By Bank, stock', stockGot], ['By Bank, debtors', debtorsGot], ['By Bank, old tools', scrap],
          ...names.map((n, x): Entry => [`By Capital: ${n}, loss`, at(bad, x)]),
        ])],
      },
      {
        text: '**(b)**',
        tables: [partnersAccount('Partners’ Capital Accounts (₹)', names, [
          row('To Realisation, investments', only(0, invValue)), row('To Bank, expenses', only(2, spent)), row('To Realisation, loss', bad), row('To Bank, final payment', pay),
        ], [
          row('By Balance b/d', capital), row('By General reserve', res), row('By Realisation, bills payable', only(1, bills)), row('By Realisation, fixed sum', only(2, fee)),
        ], false)],
      },
      {
        text: '**(c)**',
        tables: [account('Bank Account', ['₹'], [['To Balance b/d', bank], ['To Realisation, machinery', machineGot], ['To Realisation, stock', stockGot], ['To Realisation, debtors', debtorsGot], ['To Realisation, old tools', scrap]], [
          ['By Realisation, creditors', paid], [`By Capital: ${c}, expenses`, spent], [`By Loan from ${a}`, loan], ...names.map((n, x): Entry => [`By Capital: ${n}`, at(pay, x)]),
        ])],
      },
      {
        text: ['**Working notes**', `1. Creditors: ${inr(creditors)} less ${pct}% = ${inr(paid)}.`, `2. Loss on realisation: ${inr(loss)}, shared ${ratioText(ratio)}.`, `3. The loan of ${a} is repaid before the capitals. It does not enter the Realisation Account.`].join('\n'),
      },
    ],
    guide: [
      step(1, 'Assets debited at book value, debtors at the full amount, and the provision credited'),
      step(1, `Creditors credited in full and ${inr(paid)} debited as paid`),
      step(1, `Investments and bills entered against the capitals of ${a} and ${b}`),
      step(1, `Fixed sum of ${inr(fee)} debited to the realisation, and ${inr(spent)} to ${c}`),
      step(1, `Old tools credited, and the loss of ${inr(loss)} divided ${ratioText(ratio)}`),
      step(1, 'Capital accounts with the reserve and closed by the right payments'),
      step(1, `Bank Account with the loan repaid, and both sides at ${inr(bankTotal)}`),
    ],
    watch: [
      `The real expenses are no expense of the firm. They are charged to ${c}.`,
      'The bank balance, the reserve and the loan from a partner stay out of the Realisation Account.',
      'If the Bank Account does not close, look for an item that was entered in one account only.',
    ],
  };
}

function verifyPartners(s: DeskSheet): boolean {
  const f = (l: string) => sheetFigure(s, l);
  const names = /^(\w+), (\w+) and (\w+)/.exec(s.prompt.text)?.slice(1) ?? [];
  const [full = NaN, prov = NaN] = [.../Debtors ([\d,]+) less provision ([\d,]+)/.exec((s.prompt.tables?.[0]?.rows ?? []).map((r) => r[2]).join('\n')) ?? []].slice(1).map((x) => Number(x.replace(/,/g, '')));
  const o = ratioIn(s);
  const inv = after(s, 'investments at');
  const got = after(s, 'Machinery brings') + grab(s, /stock ₹ ([\d,]+)/) + grab(s, /and debtors ₹ ([\d,]+)/);
  const tools = after(s, 'books are sold for');
  const [fee, spent] = [after(s, 'fixed sum of'), after(s, 'The expenses are')];
  const off = (f('Creditors') * grab(s, /discount of (\d+)%/)) / 100;
  // What each asset lost, less the small gains.
  const loss = f('Machinery') + f('Stock') + full - prov - got + f('Investments') - inv + fee - off - tools;
  const claim = names.map((n, i) => f(`Capital: ${n}`) + part(f('General reserve') - loss, o, i));
  return agrees(s, r2({ loss, first: at(claim, 0) - inv, second: at(claim, 1) + f('Bills payable'), third: at(claim, 2) + fee - spent, bank: f('Bank') + got + tools }));
}

export const partnersUnit = unitOf(1, 'Closing the books, with items taken over by partners', 'A Realisation Account, capital accounts and the Bank Account', { build: buildPartners, verify: verifyPartners });

// ---------------------------------------------------------------- d2

function buildInsolvent(rng: Rng): DeskSheet | null {
  const ratio = [...rng.pick(RATIOS3)] as number[];
  const names = people(rng, 3) as [string, string, string];
  const [a, b, c] = names;
  const so = sum(ratio);
  const fixed = rng.bool();
  const pair = rng.pick([[3, 2], [2, 1], [5, 3], [4, 3], [5, 4]] as const);
  const unit = rng.step(30_000, 50_000, 2000);
  const reserve = so * rng.step(1000, 3000, 500);
  const res = shareOut(reserve, ratio);
  const capital = [pair[0] * unit - (fixed ? 0 : at(res, 0)), pair[1] * unit - (fixed ? 0 : at(res, 1)), rng.step(3000, 7000, 1000)];
  const loss = so * rng.step(8000, 14_000, 500);
  const estate = rng.step(500, 2000, 500);
  const cost = rng.step(3000, 8000, 1000);
  const [creditors, bank] = [rng.step(50_000, 90_000, 5000), rng.step(8000, 20_000, 1000)];
  const assets = sum(capital) + reserve + creditors - bank;
  const got = assets + cost - loss;
  const basis = capitalBasis(fixed ? capital : capital.map((x, i) => x + at(res, i)), [2]);
  const x = settleInsolvency({ before: capital.map((k, i) => k + at(res, i)), loss, ratio, insolvent: [2], estate: [0, 0, estate], basis, cashForLoss: true });
  const gap = at(x.deficiency, 2);
  if (gap < 3000 || !clean(...res, ...x.lossShares, at(x.borne, 0), at(x.borne, 1), at(x.final, 0), at(x.final, 1)) || Math.min(...capital) < 4000 || at(ratio, 0) * pair[1] === at(ratio, 1) * pair[0]) return null;
  const [m, k] = [at(x.lossShares, 0), at(x.lossShares, 1)];
  const furniture = rng.step(30_000, 50_000, 5000);
  const goods = rng.step(60_000, 90_000, 5000);
  const owed = assets - furniture - goods;
  if (owed < 30_000 || got < assets * 0.45) return null;
  const before = (i: number) => at(capital, i) + at(res, i);
  const bankTotal = bank + got + m + k + estate;
  // The learner's own loss changes the deficiency and with it all that follows.
  const lack = (o: Record<string, number>) => part(o.loss ?? 0, ratio, 2) - before(2) - estate;

  return {
    prompt: {
      text: `${listed(names)} are partners in ${pickFirm(rng)} and share profits ${ratioText(ratio)}. The firm is dissolved on 31 March 2026, when its balance sheet is as given below. The assets other than bank bring ${inr(got)}. The creditors are paid in full, and the expenses of realisation are ${inr(cost)}. ${c} is insolvent, and ${inr(estate)} is received from the private estate. ${a} and ${b} are solvent.\n\nClose the books under the rule in Garner v Murray. Prepare (a) the Realisation Account, (b) the partners’ capital accounts and (c) the Bank Account.`,
      tables: [asked(balanceSheet('Balance sheet on 31 March 2026', [['Creditors', creditors], ['General reserve', reserve], ...names.map((n, i): [string, number] => [`Capital: ${n}`, at(capital, i)])], [['Bank', bank], ['Debtors', owed], ['Stock', goods], ['Furniture', furniture]]))],
    },
    conventions: [
      fixed ? 'Capitals are fixed for the ratio in which the deficiency is borne: use the amounts of the balance sheet. For the closing, enter all items in the capital accounts.' : 'Capitals fluctuate. The last agreed capitals are those after the reserve has been divided.',
      `${a} and ${b} bring in their shares of the loss on realisation in cash.`,
    ],
    checkpoints: [
      money('loss', 'Loss on realisation', loss, 'Book values and expenses against the money received. The creditors do not change it.'),
      money('gap', `Deficiency of ${c}`, gap, 'Share of the loss, less capital, share of the reserve and money from the estate.', lack),
      money('part', `Deficiency borne by ${a}`, at(x.borne, 0), 'The ratio of the last agreed capitals of the two solvent partners.', (o) => ((o.gap ?? 0) * pair[0]) / sum(pair)),
      money('first', `Final payment to ${a}`, at(x.final, 0), 'The cash brought in and the share of the loss cancel out.', (o) => before(0) - (o.part ?? 0)),
      money('second', `Final payment to ${b}`, at(x.final, 1), 'The rest of the deficiency falls on this partner.', (o) => before(1) - ((o.gap ?? 0) - (o.part ?? 0))),
    ],
    answer: [
      { text: '**(a)**', tables: [account('Realisation Account', ['₹'], [['To Debtors', owed], ['To Stock', goods], ['To Furniture', furniture], ['To Bank, creditors', creditors], ['To Bank, expenses', cost]], [['By Creditors', creditors], ['By Bank, assets realised', got], ...names.map((n, i): Entry => [`By Capital: ${n}, loss`, at(x.lossShares, i)])])] },
      {
        text: '**(b)**',
        tables: [partnersAccount('Partners’ Capital Accounts (₹)', names, [
          row('To Realisation, loss', x.lossShares), row(`To Capital: ${c}, deficiency`, x.borne), row('To Bank, final payment', [at(x.final, 0), at(x.final, 1), 0]),
        ], [
          row('By Balance b/d', capital), row('By General reserve', res), row('By Bank, share of the loss', [m, k, 0]), row('By Bank, private estate', only(2, estate)), row(`By Capital: ${a}`, only(2, at(x.borne, 0))), row(`By Capital: ${b}`, only(2, at(x.borne, 1))),
        ], false)],
      },
      { text: '**(c)**', tables: [account('Bank Account', ['₹'], [['To Balance b/d', bank], ['To Realisation, assets', got], [`To Capital: ${a}`, m], [`To Capital: ${b}`, k], [`To Capital: ${c}, estate`, estate]], [['By Realisation, creditors', creditors], ['By Realisation, expenses', cost], [`By Capital: ${a}`, at(x.final, 0)], [`By Capital: ${b}`, at(x.final, 1)]])] },
      {
        text: [
          '**Working notes**',
          `1. Loss on realisation: ${inr(assets)} + ${inr(cost)} − ${inr(got)} = ${inr(loss)}, shared ${ratioText(ratio)}.`,
          `2. Deficiency of ${c}: ${inr(at(x.lossShares, 2))} − ${inr(at(capital, 2))} − ${inr(at(res, 2))} − ${inr(estate)} = ${inr(gap)}.`,
          fixed ? `3. Last agreed capitals, fixed: ${inr(at(capital, 0))} : ${inr(at(capital, 1))} = ${ratioText(pair)}.` : `3. Last agreed capitals, after the reserve: ${inr(before(0))} : ${inr(before(1))} = ${ratioText(pair)}.`,
          `4. Deficiency borne: ${a} ${inr(at(x.borne, 0))}, ${b} ${inr(at(x.borne, 1))}.`,
          `5. Total of the Bank Account: ${inr(bankTotal)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'Realisation Account with book values, creditors on both sides and expenses'),
      step(1, `Loss of ${inr(loss)} divided among all three partners`),
      step(1, `Reserve credited in the ratio ${ratioText(ratio)}`),
      step(1, `Deficiency of ${inr(gap)}, after the money from the estate`),
      step(1, `Deficiency divided ${ratioText(pair)}, with the basis stated`),
      step(1, `Cash of ${inr(m)} and ${inr(k)} brought in for the loss`),
      step(1, `Bank Account closed, both sides at ${inr(bankTotal)}`),
    ],
    watch: [
      'Two ratios are at work: profits for the loss and the reserve, capitals for the deficiency.',
      fixed ? 'Fixed capitals are not changed by the reserve when the ratio for the deficiency is found.' : 'With fluctuating capitals the reserve is added first. The loss on realisation is not deducted for the ratio.',
      'The solvent partners bring in cash for the loss, and not for the deficiency.',
    ],
  };
}

function verifyInsolvent(s: DeskSheet): boolean {
  const f = (l: string) => sheetFigure(s, l);
  const names = /^(\w+), (\w+) and (\w+)/.exec(s.prompt.text)?.slice(1) ?? [];
  const o = ratioIn(s);
  const loss = f('Debtors') + f('Stock') + f('Furniture') - after(s, 'than bank bring') + after(s, 'expenses of realisation are');
  const cap = names.map((n) => f(`Capital: ${n}`));
  const full = cap.map((x, i) => x + part(f('General reserve'), o, i));
  const gap = part(loss, o, 2) - at(full, 2) - grab(s, /insolvent, and ₹ ([\d,]+)/);
  const base = s.conventions.some((c) => c.startsWith('Capitals are fixed')) ? cap : full;
  const share = gap / (at(base, 0) + at(base, 1));
  return agrees(s, r2({ loss, gap, part: share * at(base, 0), first: at(full, 0) - share * at(base, 0), second: at(full, 1) - share * at(base, 1) }));
}

export const insolventUnit = unitOf(2, 'One partner is insolvent', 'Closing accounts under Garner v Murray', { build: buildInsolvent, verify: verifyInsolvent });
