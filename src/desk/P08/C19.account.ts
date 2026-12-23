/** C19.d1 and C19.d2: a Contract Account with depreciation charged, and one with plant debited at cost and a balance sheet extract. */
import type { Rng } from '@/generators/rng';
import type { Checkpoint, DeskSheet } from '../types';
import { AT_COST, FRACTION, SHARE_RULE, YEAR_END, contractAccount, midway, pickBuilder, pickWork, shareNote, takenFrom, takenPoint, unitOf } from './C19.shared';
import { agrees, figure, inr, num, printed, step, type Entry } from './kit';

const k = (rng: Rng, from: number, to: number) => 1000 * rng.int(from, to);
const near = (x: number) => 1000 * Math.round(x / 1000);

// ---------------------------------------------------------------- d1

function buildCharge(rng: Rng): DeskSheet | null {
  const c = midway(rng);
  const wages = near(c.cost * (0.28 + 0.06 * rng.next()));
  const owed = k(rng, 8, 30);
  const ohPct = rng.pick([10, 15, 20, 25]);
  const overheads = ((wages + owed) * ohPct) / 100;
  const sub = near(c.cost * (0.06 + 0.05 * rng.next()));
  const [depPct, months] = [rng.pick([10, 15, 20]), rng.pick([4, 5, 8, 9, 10])];
  const plant = 6000 * rng.int(20, 90);
  const dep = (plant * depPct * months) / 1200;
  const [returned, stolen, site] = [k(rng, 6, 20), k(rng, 3, 5), k(rng, 21, 48)];
  const issued = near(c.cost * 0.1);
  const bought = c.cost - wages - owed - overheads - sub - dep - issued + returned + stolen + site;
  if (bought < 60_000 || new Set([owed, returned, stolen, site, sub, issued]).size < 6) return null;
  const [firm, work] = [pickBuilder(rng), pickWork(rng)];
  const rest = c.cost - dep;

  const costs: Entry[] = [
    ['To Materials bought for the site', bought],
    ['To Materials from the store', issued],
    ['To Wages paid', wages],
    ['To Wages outstanding', owed],
    ['To Sub-contract charges', sub],
    ['To Overheads', overheads],
    ['To Depreciation of plant', dep],
  ];
  const leaving: Entry[] = [
    ['By Stores (materials returned)', returned],
    ['By Costing Profit and Loss A/c (materials stolen)', stolen],
    ['By Materials at site c/d', site],
  ];
  const checkpoints: Checkpoint[] = [
    { id: 'dep', label: 'Depreciation of plant', unit: 'rupees', value: dep, tolerance: 1, look: `Take ${depPct}% of the cost of the plant for ${months} months, not for the whole year.` },
    {
      id: 'cost', label: 'Cost of work to date', unit: 'rupees', value: c.cost, tolerance: 1,
      look: 'Add the wages outstanding, and work out overheads on all the wages earned. Take off the materials returned, stolen and left at the site.',
      fromOwn: (own) => rest + (own.dep ?? 0),
    },
    { id: 'certified', label: 'Value of work certified', unit: 'rupees', value: c.certified, tolerance: 1, look: `The cash received is ${c.paid}% of the work certified, so divide by ${c.paid}%.` },
    {
      id: 'notional', label: 'Notional profit', unit: 'rupees', value: c.notional, tolerance: 1,
      look: 'Add the work not yet certified to the work certified, then take off the cost of work to date.',
      fromOwn: (own) => (own.certified ?? 0) + c.uncertified - (own.cost ?? 0),
    },
    takenPoint(c, (own) => takenFrom(own.notional ?? 0, own.certified ?? 0, c.price, c.cash)),
    { id: 'reserve', label: 'Profit held back in work in progress', unit: 'rupees', value: c.reserve, tolerance: 1, look: 'Notional profit less the profit taken.', fromOwn: (own) => (own.notional ?? 0) - (own.taken ?? 0) },
  ];
  return {
    prompt: {
      text: `${firm} began a contract for ${work} on 1 April 2025. The figures for the year ended ${YEAR_END} are given below.\n\nPrepare the Contract Account for the year, showing the notional profit, the profit taken to the Costing Profit and Loss Account and the profit held back. Show your working notes.`,
      tables: [
        {
          head: ['Particulars', 'Details'],
          rows: [
            ['Contract price', inr(c.price)],
            ['Materials bought for the site', inr(bought)],
            ['Materials issued from the store', inr(issued)],
            ['Materials returned to the store', inr(returned)],
            ['Materials stolen from the site', inr(stolen)],
            [`Materials at the site on ${YEAR_END}`, inr(site)],
            ['Wages paid', inr(wages)],
            ['Wages outstanding', inr(owed)],
            ['Sub-contract charges', inr(sub)],
            ['Overheads', `${ohPct}% of wages earned (paid and outstanding)`],
            ['Plant used at the site', `Cost ${inr(plant)}, for ${months} months`],
            ['Cash received', `${inr(c.cash)}, being ${c.paid}% of work certified`],
            ['Cost of work not yet certified', inr(c.uncertified)],
          ],
        },
      ],
    },
    conventions: [`Plant is depreciated at ${depPct}% a year on cost, by the month, and only the depreciation is charged to the contract.`, AT_COST, SHARE_RULE],
    checkpoints,
    answer: [
      {
        text: [
          '**Working notes**',
          `1. Overheads: ${ohPct}% of (${inr(wages)} + ${inr(owed)}) = ${inr(overheads)}.`,
          `2. Depreciation of plant: ${inr(plant)} × ${depPct}% × ${months} ÷ 12 = ${inr(dep)}.`,
          `3. Work certified: ${inr(c.cash)} ÷ ${c.paid}% = ${inr(c.certified)}.`,
          `4. Notional profit: ${inr(c.certified)} + ${inr(c.uncertified)} − ${inr(c.cost)} = ${inr(c.notional)}.`,
          `5. Profit taken: ${shareNote(c)}`,
          `6. Profit held back: ${inr(c.notional)} − ${inr(c.taken)} = ${inr(c.reserve)}.`,
        ].join('\n'),
      },
      contractAccount(costs, leaving, c),
    ],
    guide: [
      step(1, `Materials bought and issued, wages paid and outstanding, and sub-contract charges debited`),
      step(0.5, `Overheads of ${inr(overheads)} worked out on all the wages earned`),
      step(0.5, `Depreciation of ${inr(dep)} for ${months} months`),
      step(0.5, 'Materials returned and materials at the site credited'),
      step(0.5, `Stolen materials of ${inr(stolen)} credited and sent to the Costing Profit and Loss Account`),
      step(0.5, `Cost of work to date, ${inr(c.cost)}, brought down`),
      step(1, `Work certified found from the cash received: ${inr(c.certified)}`),
      step(0.5, `Uncertified work credited at cost, ${inr(c.uncertified)}`),
      step(0.5, `Notional profit of ${inr(c.notional)}`),
      step(1, `Profit taken: ${FRACTION[c.thirds]} × cash share = ${inr(c.taken)}`),
      step(0.5, `Balance of ${inr(c.reserve)} held back in work in progress`),
    ],
    watch: [
      'Stolen materials come out of the contract, but they are a loss of the business. They never raise the cost of the work.',
      `The cash is ${c.paid}% of the certificate. Do not add ${100 - c.paid}% to it; divide by ${c.paid}%.`,
      'State the fraction you use and why. The step earns marks even if an earlier figure is wrong.',
    ],
  };
}

/** The share of the convention, from the printed price and certificate. */
const share = (certified: number, price: number) => (certified * 4 < price ? 0 : certified * 2 < price ? 1 / 3 : 2 / 3);

function verifyCharge(s: DeskSheet): boolean {
  const f = (label: string) => figure(s, label);
  const wages = f('Wages paid') + f('Wages outstanding');
  const [plant = NaN, months = NaN] = printed(s, 'Plant used at the site');
  const rate = Number(/at (\d+)% a year/.exec(s.conventions[0] ?? '')?.[1]);
  const dep = (((plant * rate) / 100) * months) / 12;
  const materials = f('Materials bought for the site') + f('Materials issued from the store') - f('Materials returned to the store') - f('Materials stolen from the site') - f(`Materials at the site on ${YEAR_END}`);
  const cost = materials + wages * (1 + f('Overheads') / 100) + f('Sub-contract charges') + dep;
  const [cash = NaN, paid = NaN] = printed(s, 'Cash received');
  const certified = (cash * 100) / paid;
  const notional = certified - (cost - f('Cost of work not yet certified'));
  const taken = (notional * share(certified, f('Contract price')) * paid) / 100;
  return agrees(s, { dep, cost, certified, notional, taken, reserve: notional - taken });
}

export const contractAccountUnit = unitOf(1, 'Contract account with the share of profit taken', 'A Contract Account in three parts, with notional profit and the share taken', { build: buildCharge, verify: verifyCharge });

// ---------------------------------------------------------------- d2

const RETURNS = [['30 June 2025', 3], ['31 July 2025', 4], ['31 August 2025', 5], ['30 November 2025', 8], ['31 December 2025', 9]] as const;

function buildPlant(rng: Rng): DeskSheet | null {
  const c = midway(rng);
  const depPct = rng.pick([10, 15, 20, 25]);
  const [until, months] = rng.pick(RETURNS);
  const [plant, sent] = [6000 * rng.int(40, 90), 6000 * rng.int(8, 25)];
  const back = sent - (sent * depPct * months) / 1200;
  const left = ((plant - sent) * (100 - depPct)) / 100;
  const wages = near(c.cost * (0.3 + 0.06 * rng.next()));
  const owed = k(rng, 8, 30);
  const direct = near(c.cost * (0.05 + 0.03 * rng.next()));
  const office = near(c.cost * (0.03 + 0.02 * rng.next()));
  const site = k(rng, 31, 58);
  const materials = c.cost + back + left + site - plant - wages - owed - direct - office;
  if (materials < 80_000 || new Set([owed, direct, office, site]).size < 4) return null;
  const [firm, work] = [pickBuilder(rng), pickWork(rng)];
  const wip = c.certified + c.uncertified - c.reserve - c.cash;
  const debits = c.cost + back + left;

  const costs: Entry[] = [
    ['To Materials', materials],
    ['To Wages paid', wages],
    ['To Wages outstanding', owed],
    ['To Direct expenses', direct],
    ['To Head office overheads', office],
    ['To Plant (at cost)', plant],
  ];
  const leaving: Entry[] = [
    ['By Plant returned to store', back],
    ['By Plant at site c/d', left],
    ['By Materials at site c/d', site],
  ];
  const checkpoints: Checkpoint[] = [
    { id: 'back', label: 'Value of plant on return to the store', unit: 'rupees', value: back, tolerance: 1, look: `Take ${depPct}% a year on its cost for ${months} months off its cost.` },
    { id: 'left', label: `Value of plant at the site on ${YEAR_END}`, unit: 'rupees', value: left, tolerance: 1, look: 'Leave out the plant that went back. The rest was at the site for the whole year.' },
    {
      id: 'cost', label: 'Cost of work to date', unit: 'rupees', value: c.cost, tolerance: 1,
      look: 'Debit the plant at full cost and credit the two plant values and the materials at the site. Include the wages outstanding.',
      fromOwn: (own) => debits - (own.back ?? 0) - (own.left ?? 0),
    },
    { id: 'notional', label: 'Notional profit', unit: 'rupees', value: c.notional, tolerance: 1, look: 'Work certified and work not yet certified, less the cost of work to date.', fromOwn: (own) => c.certified + c.uncertified - (own.cost ?? 0) },
    takenPoint(c, (own) => takenFrom(own.notional ?? 0, c.certified, c.price, c.cash)),
    {
      id: 'wip', label: 'Work in progress in the balance sheet, after deductions', unit: 'rupees', value: wip, tolerance: 1,
      look: 'Take off both the profit held back and the cash received.',
      fromOwn: (own) => c.certified + c.uncertified - ((own.notional ?? 0) - (own.taken ?? 0)) - c.cash,
    },
  ];
  return {
    prompt: {
      text: `${firm} took up a contract for ${work} on 1 April 2025 and sent plant to the site on that day. The books show the figures below for the year ended ${YEAR_END}.\n\n(a) Prepare the Contract Account, debiting the plant at cost.\n(b) Show how the contract appears in the balance sheet on ${YEAR_END}.`,
      tables: [
        {
          head: ['Particulars', 'Details'],
          rows: [
            ['Contract price', inr(c.price)],
            ['Materials sent to the site', inr(materials)],
            ['Wages paid', inr(wages)],
            ['Wages outstanding', inr(owed)],
            ['Direct expenses', inr(direct)],
            ['Share of head office overheads', inr(office)],
            ['Plant sent to the site, at cost', inr(plant)],
            [`Plant returned to the store on ${until}`, `Had cost ${inr(sent)}`],
            [`Materials at the site on ${YEAR_END}`, inr(site)],
            ['Work certified', inr(c.certified)],
            ['Cost of work not yet certified', inr(c.uncertified)],
            ['Cash received', inr(c.cash)],
          ],
        },
      ],
    },
    conventions: [`Plant loses value at ${depPct}% a year on cost, counted by the month.`, AT_COST, SHARE_RULE],
    checkpoints,
    answer: [
      {
        text: [
          '**Working notes**',
          `1. Plant returned: ${inr(sent)} − ${inr(sent)} × ${depPct}% × ${months} ÷ 12 = ${inr(back)}.`,
          `2. Plant at the site: ${inr(plant)} − ${inr(sent)} = ${inr(plant - sent)}, less ${depPct}% = ${inr(left)}.`,
          `3. Notional profit: ${inr(c.certified)} + ${inr(c.uncertified)} − ${inr(c.cost)} = ${inr(c.notional)}.`,
          `4. Profit taken: ${shareNote(c)}`,
          `5. Profit held back: ${inr(c.notional)} − ${inr(c.taken)} = ${inr(c.reserve)}.`,
        ].join('\n'),
      },
      contractAccount(costs, leaving, c),
      {
        text: `**(b) Balance Sheet on ${YEAR_END} (extract)**`,
        tables: [
          {
            head: ['Assets', '₹', '₹'],
            rows: [
              ['Work in progress: work certified', num(c.certified), ''],
              ['Work in progress: work not certified', num(c.uncertified), ''],
              ['', num(c.certified + c.uncertified), ''],
              ['Less: profit held back', num(c.reserve), ''],
              ['', num(c.certified + c.uncertified - c.reserve), ''],
              ['Less: cash received', num(c.cash), num(wip)],
              ['Plant at site', '', num(left)],
              ['Materials at site', '', num(site)],
              ['**Liabilities**', '', ''],
              ['Wages outstanding', '', num(owed)],
            ],
          },
        ],
      },
    ],
    guide: [
      step(1, 'Debit side: materials, wages paid and outstanding, direct expenses, overheads, and plant at full cost'),
      step(1, `Plant returned credited at ${inr(back)}, after ${months} months’ depreciation`),
      step(0.5, `Plant at the site credited at ${inr(left)}`),
      step(0.5, `Materials at the site credited and cost of work to date found, ${inr(c.cost)}`),
      step(1, `Work certified and uncertified credited, and notional profit of ${inr(c.notional)} found`),
      step(1, `Profit taken: ${FRACTION[c.thirds]} × cash share = ${inr(c.taken)}`),
      step(0.5, `Profit held back of ${inr(c.reserve)} carried to work in progress`),
      step(1, `Balance sheet: work in progress less profit held back and cash received, ${inr(wip)}`),
      step(0.5, 'Balance sheet: plant and materials at the site as assets, and wages outstanding as a liability'),
    ],
    watch: [
      'Plant that went back is credited at its value on that day, not at cost, so that the contract bears its wear.',
      'Take the profit **held back** off work in progress, not the profit taken.',
      'Plant and materials at the site are assets in their own right. They are not part of work in progress.',
    ],
  };
}

function verifyPlant(s: DeskSheet): boolean {
  const f = (label: string) => figure(s, label);
  const row = s.prompt.tables?.[0]?.rows.find((r) => r[0]?.startsWith('Plant returned'));
  const months = RETURNS.find(([day]) => row?.[0]?.endsWith(day))?.[1] ?? NaN;
  const sent = figure(s, row?.[0] ?? '');
  const rate = Number(/at (\d+)% a year/.exec(s.conventions[0] ?? '')?.[1]) / 100;
  const plant = f('Plant sent to the site, at cost');
  const wear = sent * rate * (months / 12) + (plant - sent) * rate;
  const cost = f('Materials sent to the site') - f(`Materials at the site on ${YEAR_END}`) + f('Wages paid') + f('Wages outstanding') + f('Direct expenses') + f('Share of head office overheads') + wear;
  const [certified, uncertified, cash] = [f('Work certified'), f('Cost of work not yet certified'), f('Cash received')];
  const notional = certified + uncertified - cost;
  const taken = (notional * share(certified, f('Contract price')) * cash) / certified;
  return agrees(s, { back: sent * (1 - (rate * months) / 12), left: (plant - sent) * (1 - rate), cost, notional, taken, wip: cost + taken - cash });
}

export const plantAtCostUnit = unitOf(2, 'Contract account with plant at cost, and the balance sheet', 'A Contract Account with plant debited at cost, and a balance sheet extract', { build: buildPlant, verify: verifyPlant });
