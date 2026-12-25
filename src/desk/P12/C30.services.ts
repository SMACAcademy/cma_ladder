/** C30.d3 and C30.d4: two services of a firm costed by hours and by activities; levels, drivers and limits in words. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { exact, grab, search, statement, sum } from './C30.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('C30');

interface Office { firm: string; one: string; two: string; staff: string }
const OFFICES: Office[] = [
  { firm: 'Chitra Tax Associates', one: 'Tax returns', two: 'Business advice', staff: 'professional staff' },
  { firm: 'Anmol Legal Services', one: 'Property papers', two: 'Company work', staff: 'lawyers' },
  { firm: 'Setu Design Studio', one: 'House plans', two: 'Factory plans', staff: 'architects' },
  { firm: 'Nivedan Translators', one: 'Certificates', two: 'Technical books', staff: 'translators' },
  { firm: 'Sagar Survey Office', one: 'Home surveys', two: 'Road surveys', staff: 'surveyors' },
];

function buildServices(rng: Rng): DeskSheet | null {
  const x = rng.pick(OFFICES);
  const c = search(3000, () => {
    const hours: [number, number] = [100 * rng.int(8, 16), 100 * rng.int(18, 32)];
    const [fee, pay] = [100 * rng.int(8, 15), 50 * rng.int(6, 12)];
    const clients: [number, number] = [10 * rng.int(6, 12), 10 * rng.int(2, 5)];
    const papers: [number, number] = [10 * rng.int(30, 60), 10 * rng.int(10, 35)];
    const comp: [number, number] = [100 * rng.int(4, 12), 100 * rng.int(3, 11)];
    const rates = [100 * rng.int(20, 60), 50 * rng.int(6, 24), 10 * rng.int(15, 45)] as [number, number, number];
    const use = [clients, papers, comp];
    const cost = use.map((u, i) => (rates[i] as number) * sum(u)) as [number, number, number];
    const total = sum(cost);
    const all = sum(hours);
    const perHour = total / all;
    const gross = hours.map((h) => h * (fee - pay)) as [number, number];
    const old = hours.map((h, i) => (gross[i] as number) - h * perHour) as [number, number];
    const drawn = [0, 1].map((i) => sum(use.map((u, k) => (u[i] as number) * (rates[k] as number)))) as [number, number];
    const now = gross.map((g, i) => g - (drawn[i] as number)) as [number, number];
    if (!clean(perHour, ...old, ...now) || now[0] > 0.7 * old[0] || papers[0] / hours[0] <= papers[1] / hours[1]) return null;
    return { hours, fee, pay, clients, papers, comp, rates, cost, total, all, perHour, gross, old, drawn, now };
  });
  if (c === null) return null;
  const { hours, fee, pay, clients, papers, comp, rates, cost, total, all, perHour, gross, old, drawn, now } = c;
  const pct = (p: number, i: 0 | 1) => (100 * p) / (hours[i] * fee);

  return {
    prompt: {
      text: `${x.firm} sells two services and bills both at ${inr(fee)} an hour. Its ${x.staff} are paid ${inr(pay)} for each hour billed. Support costs of the month have so far been shared by hours billed.\n\n(a) Prepare a statement of profit for each service, with support costs shared by hours billed.\n(b) Prepare the statement again, with support costs charged by activity.\n(c) What wrong step might the first statement lead the firm to take?\n(d) When would the two methods give the same profits?`,
      tables: [
        { head: ['Hours', x.one, x.two], rows: [['Hours billed', ...hours.map(num)]] },
        {
          head: ['Support activity', 'Cost', 'Driver', x.one, x.two],
          rows: [
            ['Looking after clients', inr(cost[0]), 'Number of clients', ...clients.map(num)],
            ['Handling documents', inr(cost[1]), 'Documents handled', ...papers.map(num)],
            ['Computers', inr(cost[2]), 'Computer hours', ...comp.map(num)],
          ],
        },
      ],
    },
    conventions: ['Pay of the staff who bill hours is a direct cost.'],
    checkpoints: [
      exact('rate', 'Support cost for each hour billed', perHour, 'All the support cost ÷ the hours billed for both services.'),
      exact('old', `Profit of ${x.one}, by hours billed`, old[0], 'Fees less pay, less hours × the support rate.', (own) => gross[0] - (own.rate ?? 0) * hours[0]),
      exact('drawn', `Support cost of ${x.one}, by activity`, drawn[0], 'Rate of each driver × the use made by this service.'),
      exact('newOne', `Profit of ${x.one}, by activity`, now[0], 'The same fees and pay; only the support cost changes.', (own) => gross[0] - (own.drawn ?? 0)),
      exact('newTwo', `Profit of ${x.two}, by activity`, now[1], 'It bears the support cost that is left.', (own) => gross[1] - total + (own.drawn ?? 0)),
    ],
    answer: [
      {
        text: `**(a) Support costs shared by hours**\nSupport cost: ${cost.map((c) => inr(c)).join(' + ')} = ${inr(total)}. For each hour: ${inr(total)} ÷ ${num(all)} = ${inr(perHour)}.`,
        tables: [
          statement('Profit by service, hours billed', [`${x.one} (₹)`, `${x.two} (₹)`, 'Total (₹)'], [
            ['Fees', ...hours.map((h) => h * fee), all * fee],
            ['Less: Pay of staff', ...hours.map((h) => h * pay), all * pay],
            ['Less: Support costs', ...hours.map((h) => h * perHour), total],
            ['**Profit**', ...old, sum(old)],
          ]),
        ],
      },
      {
        text: `**(b) Support costs by activity**\nRates: ${inr(cost[0])} ÷ ${num(sum(clients))} = ${inr(rates[0])} a client; ${inr(cost[1])} ÷ ${num(sum(papers))} = ${inr(rates[1])} a document; ${inr(cost[2])} ÷ ${num(sum(comp))} = ${inr(rates[2])} a computer hour.`,
        tables: [
          statement('Profit by service, activity based', [`${x.one} (₹)`, `${x.two} (₹)`, 'Total (₹)'], [
            ['Fees less pay of staff', ...gross, sum(gross)],
            ['Less: Looking after clients', ...clients.map((c) => c * rates[0]), cost[0]],
            ['Less: Handling documents', ...papers.map((c) => c * rates[1]), cost[1]],
            ['Less: Computers', ...comp.map((c) => c * rates[2]), cost[2]],
            ['**Support costs**', ...drawn, total],
            ['**Profit**', ...now, sum(now)],
          ]),
        ],
      },
      {
        text: [
          `**(c) A wrong step**\nShared by hours, both services seem to earn ${toDecimals(pct(old[0], 0), 1)}% of their fees. By activity the figures are ${toDecimals(pct(now[0], 0), 1)}% for ${x.one.toLowerCase()} and ${toDecimals(pct(now[1], 1), 1)}% for ${x.two.toLowerCase()}. The firm might look for more ${x.one.toLowerCase()} at the present fee, the very work that earns least. It has many more clients and documents for each hour billed.`,
          '**(d) When the methods agree**\nThey give the same profits if each service uses every driver in the same proportion as its hours billed. They come close to each other if support costs are small beside fees and pay.',
        ].join('\n\n'),
      },
    ],
    guide: [
      step(1, `Support rate of ${inr(perHour)} an hour`),
      step(1, `Profits of ${inr(old[0])} and ${inr(old[1])} by hours`),
      step(1, `Rates of ${inr(rates[0])} a client, ${inr(rates[1])} a document and ${inr(rates[2])} a computer hour`),
      step(1, `Support cost of ${inr(drawn[0])} for ${x.one.toLowerCase()} and ${inr(drawn[1])} for ${x.two.toLowerCase()}`),
      step(1, `Profits of ${inr(now[0])} and ${inr(now[1])} by activity`),
      step(1, `Wrong step: more ${x.one.toLowerCase()} at the present fee, because its true profit is hidden`),
      step(1, 'Same result when drivers are used in proportion to hours, or when support cost is small'),
    ],
    watch: [
      'Total profit is the same in both statements. Use this as a check.',
      'Staff pay is traced to each service by hours in both parts. Do not put it into an activity pool.',
      'In part (d), a full answer speaks of the **proportions** in which the drivers are used.',
    ],
  };
}

function verifyServices(s: DeskSheet): boolean {
  const rows = ['Looking after clients', 'Handling documents', 'Computers'];
  const [h1, h2] = [figure(s, 'Hours billed', 1), figure(s, 'Hours billed', 2)];
  const margin = grab(s, /both at ₹ ([\d,]+)/) - grab(s, /are paid ₹ ([\d,]+)/);
  const total = sum(rows.map((r) => figure(s, r, 1)));
  const drawn = (i: number) => sum(rows.map((r) => (figure(s, r, 1) * figure(s, r, 2 + i)) / (figure(s, r, 3) + figure(s, r, 4))));
  return agrees(s, { rate: total / (h1 + h2), old: h1 * margin - (total * h1) / (h1 + h2), drawn: drawn(1), newOne: h1 * margin - drawn(1), newTwo: h2 * margin - drawn(2) });
}

// ---------------------------------------------------------------- d4

type Level = 'Unit' | 'Batch' | 'Product' | 'Facility';
interface Work { does: string; level: Level; driver: string; why: string }
interface Works { firm: string; makes: string; plain: string; special: string; work: [Work, Work, Work, Work] }
const WORKS: Works[] = [
  {
    firm: 'Kesari Tools', makes: 'spanners and special moulds', plain: 'spanners', special: 'moulds',
    work: [
      { does: 'grinding each piece', level: 'Unit', driver: 'machine hours', why: 'it is done for every piece' },
      { does: 'setting up the press', level: 'Batch', driver: 'number of set-ups', why: 'it is done once for each run' },
      { does: 'drawing the design of a new mould', level: 'Product', driver: 'number of designs, or design hours', why: 'it serves one product, however many are made' },
      { does: 'insuring the factory building', level: 'Facility', driver: 'floor space, as a rough basis only', why: 'it serves the whole works' },
    ],
  },
  {
    firm: 'Narmada Garments', makes: 'plain T-shirts and wedding coats', plain: 'T-shirts', special: 'wedding coats',
    work: [
      { does: 'sewing buttons by machine', level: 'Unit', driver: 'machine hours, or number of pieces', why: 'every piece needs it' },
      { does: 'laying out the cloth for one cutting lot', level: 'Batch', driver: 'number of cutting lots', why: 'one layout serves the whole lot' },
      { does: 'making the pattern for a new style', level: 'Product', driver: 'number of styles', why: 'it is needed once for each style' },
      { does: 'guarding the premises', level: 'Facility', driver: 'none that is exact; number of staff may serve', why: 'it would be needed with any range of styles' },
    ],
  },
  {
    firm: 'Vaigai Furniture', makes: 'office chairs and carved tables', plain: 'office chairs', special: 'carved tables',
    work: [
      { does: 'polishing each article', level: 'Unit', driver: 'polishing hours', why: 'the work grows with every article' },
      { does: 'ordering wood for one lot', level: 'Batch', driver: 'number of purchase orders', why: 'one order covers the whole lot' },
      { does: 'keeping the parts list of a model up to date', level: 'Product', driver: 'number of parts, or of changes', why: 'the list belongs to one model' },
      { does: 'paying the salary of the works manager', level: 'Facility', driver: 'none that is exact; direct wages may serve', why: 'the manager looks after the whole works' },
    ],
  },
  {
    firm: 'Malwa Foods', makes: 'glucose biscuits and festival gift boxes', plain: 'glucose biscuits', special: 'gift boxes',
    work: [
      { does: 'wrapping each packet', level: 'Unit', driver: 'number of packets, or machine hours', why: 'each packet needs it' },
      { does: 'cleaning the mixer before each batch', level: 'Batch', driver: 'number of batches', why: 'it is done once, whatever the size of the batch' },
      { does: 'getting approval for the recipe of a new biscuit', level: 'Product', driver: 'number of recipes', why: 'approval is given for one product' },
      { does: 'heating and lighting the works', level: 'Facility', driver: 'floor space, as a rough basis only', why: 'all products share the building' },
    ],
  },
  {
    firm: 'Teesta Lamps', makes: 'LED bulbs and stage lights', plain: 'LED bulbs', special: 'stage lights',
    work: [
      { does: 'testing every lamp', level: 'Unit', driver: 'number of lamps, or testing hours', why: 'each lamp is tested' },
      { does: 'moving each finished lot to the store', level: 'Batch', driver: 'number of movements', why: 'one trip carries one lot' },
      { does: 'renewing the safety licence of one model', level: 'Product', driver: 'number of models licensed', why: 'the licence belongs to that model' },
      { does: 'running the works canteen', level: 'Facility', driver: 'number of employees, as a rough basis', why: 'it serves everybody in the works' },
    ],
  },
];

function buildWords(rng: Rng): DeskSheet {
  const x = rng.pick(WORKS);
  const work = rng.shuffle(x.work);
  const second = rng.bool();
  const b = second
    ? {
        ask: `(b) “Activity based costing will give us the exact cost of every product and save us money at once.” Reply to the manager in three points. (3 marks)`,
        title: '**(b) Reply to the manager**',
        points: [
          `**Not exact.** Some cost has no true driver. The work of ${(x.work[3] as Work).does}, for example, can be shared only on a rough basis.`,
          '**No saving at once.** The method shares the same total cost in another way. Money is saved only when managers cut activities or do them better.',
          '**It has a cost.** Pools have to be set up and drivers counted month after month. The system is worth it only if better decisions repay that work.',
        ],
        guide: ['Some costs have no true driver, so the result is not exact', 'Total cost is unchanged until managers act', 'Collecting the data has a cost, to be weighed against the gain'],
      }
    : {
        ask: `(b) All overhead is now charged at one rate per labour hour. Explain in three points why this misleads the firm about its ${x.plain} and its ${x.special}. (3 marks)`,
        title: '**(b) Why one rate misleads**',
        points: [
          `**Wrong cause.** The rate assumes that all overhead follows labour hours. Set-ups, orders and design do not.`,
          `**Effect.** The ${x.plain}, made in long runs, have most of the hours and are charged too much. The ${x.special}, made in small lots, cause more batch and product work for each unit and are charged too little.`,
          `**Harm.** Prices and product mix go wrong. The firm may price its ${x.plain} out of the market and push ${x.special} that earn little or nothing.`,
        ],
        guide: ['One rate assumes that all overhead follows labour hours', 'Long-run goods charged too much and small-lot goods too little', 'Harm to prices or to the product mix'],
      };
  return {
    prompt: {
      text: `${x.firm} makes ${x.makes}. The ${x.plain} are made in long runs and the ${x.special} in small lots. The accountant is planning activity based costing and begins with four pieces of work: ${work.slice(0, 3).map((w) => w.does).join('; ')}; and ${(work[3] as Work).does}.\n\n(a) For each of the four, name the level of activity, give the reason, and suggest a cost driver. (4 marks)\n${b.ask}`,
    },
    conventions: ['Use the four levels unit, batch, product and facility. No figures are needed.'],
    checkpoints: [],
    answer: [
      {
        text: '**(a) Levels and drivers**',
        tables: [{ caption: 'Four activities', head: ['Activity', 'Level', 'Reason', 'Cost driver'], rows: work.map((w) => [w.does.charAt(0).toUpperCase() + w.does.slice(1), w.level, w.why.charAt(0).toUpperCase() + w.why.slice(1), w.driver.charAt(0).toUpperCase() + w.driver.slice(1)]) }],
      },
      { text: [b.title, ...b.points.map((p, i) => `${i + 1}. ${p}`)].join('\n') },
    ],
    guide: [
      ...work.map((w) => step(1, `Part (a): ${w.does} is at ${w.level.toLowerCase()} level, with a reason and a sensible driver`)),
      ...b.guide.map((g) => step(1, `Part (b): ${g.charAt(0).toLowerCase()}${g.slice(1)}`)),
    ],
    watch: [
      'Ask how often the work is done: for each unit, for each lot, for one product, or for the works as a whole.',
      'A driver must be something that can be **counted** or measured. “The purchase department” is not a driver.',
      'Facility-level cost has no true driver. Say so, rather than inventing one.',
    ],
  };
}

function verifyWords(s: DeskSheet): boolean {
  const x = WORKS.find((w) => s.prompt.text.startsWith(w.firm));
  const rows = s.answer[0]?.tables?.[0]?.rows ?? [];
  const points = (s.answer[1]?.text ?? '').split('\n').filter((l) => /^\d\. /.test(l));
  return (
    x !== undefined && s.checkpoints.length === 0 && rows.length === 4 && points.length === 3 && s.guide.length === 7 &&
    x.work.every((w) => s.prompt.text.includes(w.does) && rows.some((r) => r[0]?.toLowerCase() === w.does.toLowerCase() && r[1] === w.level)) &&
    new Set(rows.map((r) => r[1])).size === 4
  );
}

export const servicesUnit = unitOf(3, 'Two services of an office, by hours and by activity', 'Profit statements both ways, a wrong step and when the methods agree', { build: buildServices, verify: verifyServices });
export const wordsUnit = unitOf(4, 'Theory: levels, drivers and limits', 'Four activities placed at their level with a driver, then three points', { build: buildWords, verify: verifyWords });
