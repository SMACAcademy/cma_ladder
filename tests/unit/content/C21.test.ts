import { describe, expect, it } from 'vitest';
import type { McqQuestion, TfQuestion } from '@/content/types';
import { templates } from '@/generators/C/C21';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';

const column = (q: McqQuestion, c = 1): number[] => (q.prompt.tables?.[0]?.rows ?? []).map((r) => n(r[c]));
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
/** Loads and distances of the printed truck trip. */
const stages = (q: McqQuestion): [number, number][] => {
  const m = /with (\d+) tonnes.*Station Q, (\d+) km away, it unloads (\d+) tonnes.*Station R, (\d+) km.*loads (\d+) tonnes and.*distance of (\d+) km/.exec(q.prompt.text)!.slice(1).map(Number) as [number, number, number, number, number, number];
  return [[m[0], m[1]], [m[0] - m[2], m[3]], [m[4], m[5]]];
};
const busKm = (q: McqQuestion) => cap(q, /runs (\d+) buses/) * cap(q, /makes (\d+) round/) * cap(q, /on (\d+) days/) * 2 * cap(q, /(?:towns|route) (\d+) km/);
/** Room-days let, weighted by rent, for the three kinds of rooms. */
const singleDays = (q: McqQuestion) => {
  const [rooms, let_] = [column(q), column(q, 2)];
  const d = cap(q, /double room is ([\d.]+) times/);
  const weights = [1, d, d * cap(q, /family room is ([\d.]+) times/)];
  return sum(rooms.map((x, i) => (x * 360 * let_[i]! * weights[i]!) / 100));
};

describe('C21 operating costing: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'C21.cost-of-a-tonne-km': (q) => rs(q)[0]! / cap(q, /market (\d+) km/) / cap(q, /takes (\d+) tonnes/),
      'C21.absolute-tonne-km': (q) => sum(stages(q).map(([t, km]) => t * km)),
      'C21.commercial-tonne-km': (q) => (sum(stages(q).map(([t]) => t)) / 3) * sum(stages(q).map(([, km]) => km)),
      'C21.passenger-km-of-a-month': (q) => busKm(q) * cap(q, /has (\d+) seats/) * (pc(q)[0]! / 100),
      'C21.cost-of-a-passenger-km': (q) => sum(column(q)) / (busKm(q) * cap(q, /has (\d+) seats/) * (pc(q)[0]! / 100)),
      'C21.break-even-occupancy': (q) => {
        const full = cap(q, /has (\d+) seats/) * rs(q)[1]! * cap(q, /trip of ([\d,]+) km/);
        return (100 * rs(q)[0]!) / (full - (full * pc(q)[0]!) / 100);
      },
      'C21.cost-of-a-hired-km': (q) => {
        const [driver, office, run] = rs(q) as [number, number, number];
        const paid = 1 - pc(q)[0]! / 100;
        const km = cap(q, /runs ([\d,]+) km/);
        return driver / (km * paid) + office / cap(q, /out (\d+) cars/) / (km * paid) + run / paid;
      },
      'C21.cost-of-a-delivery-tonne-km': (q) => {
        const [hour, run] = rs(q) as [number, number];
        const [km, tonnes] = [cap(q, /depot (\d+) km/), cap(q, /take (\d+) tonnes/)];
        const minutes = (120 * km) / cap(q, /at (\d+) km an hour/) + cap(q, /Loading takes (\d+)/) + cap(q, /unloading takes (\d+)/);
        return (minutes * hour) / 60 / (tonnes * km) + (2 * run) / tonnes;
      },
      'C21.freight-with-profit': (q) => (rs(q)[0]! * 100) / (100 - pc(q)[0]!),
      'C21.takings-with-commission': (q) => ((rs(q)[0]! + rs(q)[1]!) * 100) / (100 - pc(q)[0]! - pc(q)[1]!),
      'C21.fare-for-the-route': (q) => {
        const km = busKm(q);
        const takings = ((rs(q)[0]! + km * rs(q)[1]!) * 100) / (100 - pc(q)[0]! - pc(q)[1]!);
        return (takings / (km * cap(q, /carries (\d+)/))) * cap(q, /route (\d+) km/);
      },
      'C21.room-days-of-a-year': (q) => {
        const m = cap(q, /In the (\d+) months/);
        return 0.3 * cap(q, /has (\d+) rooms/) * (m * pc(q)[0]! + (12 - m) * pc(q)[1]!);
      },
      'C21.equal-single-room-days': singleDays,
      'C21.rent-of-a-single-room': (q) => ((rs(q)[0]! * 12 + rs(q)[1]!) * 100) / (100 - pc(q)[0]! - pc(q)[1]!) / singleDays(q),
      'C21.room-rent-in-the-season': (q) => {
        const [high, low, part, profit] = pc(q) as [number, number, number, number];
        const half = 180 * cap(q, /has (\d+) rooms/);
        const cost = ((half * high) / 100 + (half * low) / 100) * rs(q)[0]! + rs(q)[1]!;
        return (cost * 100) / (100 - profit) / ((half * high) / 100 + (half * low * part) / 10_000);
      },
      'C21.patient-days-of-a-year': (q) => {
        const m = /has (\d+) beds.*use on (\d+) days, and (\d+) of them on another (\d+) days.*for (\d+) bed-days/.exec(q.prompt.text)!.slice(1).map(Number) as [number, number, number, number, number];
        return m[0] * m[1] + m[2] * m[3] + m[4];
      },
      'C21.cost-of-a-ward-patient-day': (q) => {
        const general = (cap(q, /general ward has (\d+)/) * pc(q)[0]! * 30) / 100;
        const care = (cap(q, /care unit has (\d+)/) * pc(q)[1]! * 30) / 100;
        return rs(q)[0]! / (general + care * cap(q, /cost (\d+) times/));
      },
      'C21.break-even-patient-days': (q) => {
        const [rent, fees, nurses, food, medicine, wash, other] = column(q) as [number, number, number, number, number, number, number];
        const days = cap(q, /served ([\d,]+) patient-days/);
        return (rent + nurses + other) / ((days * rs(q)[0]! - fees - food - medicine - wash) / days);
      },
      'C21.cost-of-a-unit-of-power': (q) => {
        const made = cap(q, /made ([\d,]+) kWh/);
        return (cap(q, /burnt (\d+) tonnes/) * rs(q)[0]! + rs(q)[1]! - rs(q)[2]!) / (made - (made * pc(q)[0]!) / 100);
      },
    },
  });

  it('the place of the right figure among the sorted options does not give it away', () => {
    for (const t of templates.filter((x) => x.kind === 'mcq')) {
      const places = [0, 0, 0, 0];
      let figures = true;
      for (let seed = 1; seed <= 200 && figures; seed++) {
        const q = build<McqQuestion>(templates, t.id, seed);
        const values = q.options.map((o) => (/^(₹ )?[\d,.]+%?$/.test(o.text) ? n(o.text.replace('%', '')) : NaN));
        figures = values.every(Number.isFinite);
        const place = values.filter((v) => v < n(answerOf(q).replace('%', ''))).length;
        places[place] = (places[place] ?? 0) + 1;
      }
      if (figures) expect(Math.max(...places) / 200, `${t.id}: ${places.join(' ')}`).toBeLessThanOrEqual(0.7);
    }
  });

  it('is mostly multiple choice, and true/false questions give both verdicts', () => {
    expect(templates.filter((t) => t.kind === 'mcq').length / templates.length).toBeGreaterThanOrEqual(0.9);
    const yes = Array.from({ length: 100 }, (_, i) => build<TfQuestion>(templates, 'C21.tf-operating-costing', i + 1).answer).filter(Boolean).length;
    expect(yes).toBeGreaterThan(30);
    expect(yes).toBeLessThan(70);
  });

  it('the reason after a statement on commercial tonne-km does not contradict it', () => {
    // The reason is shown after the true statement, so it must not call the stage-by-stage sum commercial.
    const reasons = Array.from({ length: 300 }, (_, i) => JSON.stringify(build<McqQuestion>(templates, 'C21.three-statements-units', i + 1))).filter((s) => s.includes('Commercial tonne-km add up') || s.includes('Commercial tonne-km use total'));
    expect(reasons.length).toBeGreaterThan(10);
    for (const s of reasons) expect(s).toMatch(/stage by stage gives absolute tonne-km/);
  });

  it('questions on tonne-km and on takings state their basis', () => {
    for (let seed = 1; seed <= 50; seed++) {
      expect(build<McqQuestion>(templates, 'C21.absolute-tonne-km', seed).conventions.join(' ')).toMatch(/own load/);
      expect(build<McqQuestion>(templates, 'C21.commercial-tonne-km', seed).conventions.join(' ')).toMatch(/simple average/);
      for (const id of ['C21.takings-with-commission', 'C21.fare-for-the-route']) expect(build<McqQuestion>(templates, id, seed).conventions.join(' ')).toMatch(/of takings, not of cost/);
    }
  });

  it('keyed answers of the word banks follow simple rules', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const unit = build<McqQuestion>(templates, 'C21.unit-for-a-service', seed);
      const u = unit.prompt.text;
      const want = /cement|coal|sand/.test(u) ? 'Tonne-km' : /bus service|airline|metro/.test(u) ? 'Passenger-km' : /lodge|resort/.test(u) ? 'Room-day' : 'Patient-day';
      expect(answerOf(unit), u).toBe(want);

      const other = build<McqQuestion>(templates, 'C21.unit-for-other-services', seed);
      const o = other.prompt.text;
      const what = /generator|solar/.test(o) ? 'Kilowatt-hour' : /canteen|lunches/.test(o) ? 'Meal served' : /college|school/.test(o) ? 'Full-time student for a year' : '100 articles washed';
      expect(answerOf(other), o).toBe(what);

      const cost = build<McqQuestion>(templates, 'C21.kind-of-vehicle-cost', seed);
      const c = cost.prompt.text;
      const group = /Income tax|loan/.test(c) ? 'Not an operating cost' : /Servicing of|tyres in place/.test(c) ? 'Maintenance charge' : /Diesel|each kilometre|grease|each trip/.test(c) ? 'Running charge' : 'Standing charge';
      expect(answerOf(cost), c).toBe(group);

      const feature = build<McqQuestion>(templates, 'C21.feature-of-a-service', seed);
      const f = feature.prompt.text;
      const kind = /empty|store up/.test(f) ? 'It cannot be kept in stock' : /patient has|passenger travels/.test(f) ? 'It is given and used at the same time' : /guests|haircut/.test(f) ? 'It differs from one occasion to the next' : 'It cannot be seen or touched before it is bought';
      expect(answerOf(feature), f).toBe(kind);
    }
  });
});
