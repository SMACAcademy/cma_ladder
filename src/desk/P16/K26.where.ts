/** K26.d2: three gaps and one team. The widest gap in per cent is not always worth the most, and the weeks of the team are short. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, allText, at, grab, inr, num, patient, pickFirm, plainCheck, rupeeCheck, step, unitsFor } from './K21.kit';

const POOL = [
  { name: 'Deliveries', partner: 'a courier service' },
  { name: 'Invoices', partner: 'an electricity company' },
  { name: 'Machine repairs', partner: 'a bus company' },
  { name: 'Purchase orders', partner: 'a hospital group' },
  { name: 'Customer calls', partner: 'an insurance firm' },
  { name: 'Returned goods', partner: 'a mail-order house' },
] as const;

interface Process { name: string; partner: string; n: number; a: number; b: number; s: number; weeks: number; save: number; wide: number }

function build(rng: Rng): DeskSheet | null {
  const list: Process[] = rng.shuffle([...POOL]).slice(0, 3).map((p) => {
    const b = rng.step(20, 200, 10);
    const a = b + rng.step(10, 160, 10);
    const n = rng.step(1000, 12_000, 500);
    const s = rng.pick([30, 40, 50, 60, 70, 80]);
    return { ...p, n, a, b, s, weeks: rng.int(8, 26), save: (n * (a - b) * s) / 100, wide: ((a - b) * 100) / a };
  });
  const have = rng.step(26, 44, 2);
  const weeks = list.reduce((t, p) => t + p.weeks, 0);
  const plans = [[0], [1], [2], [0, 1], [0, 2], [1, 2]].map((ids) => ({ ids, weeks: ids.reduce((t, i) => t + (list[i] as Process).weeks, 0), save: ids.reduce((t, i) => t + (list[i] as Process).save, 0) }));
  const fit = plans.filter((p) => p.weeks <= have).sort((x, y) => y.save - x.save);
  const [best, second] = [fit[0], fit[1]];
  if (!best || !second || weeks <= have || best.save - second.save < 12_000 || list.some((p) => p.save < 20_000 || p.save > 900_000 || !Number.isInteger(p.save))) return null;
  const widest = [...list].sort((x, y) => y.wide - x.wide) as [Process, Process, Process];
  if (widest[0].wide - widest[1].wide < 4) return null;
  const inPlan = best.ids.some((i) => list[i] === widest[0]);
  if (inPlan && rng.bool(0.5)) return null;
  if (best.ids.length === 1 && rng.bool(0.5)) return null;
  const months = rng.pick([4, 5, 6, 8, 9, 10, 12, 15]);
  const cost = (best.save * months) / 12;
  if (!Number.isInteger(cost) || cost % 1000 !== 0) return null;
  const chosen = best.ids.map((i) => list[i] as Process);
  const names = (ps: Process[]) => ps.map((p) => p.name.toLowerCase()).join(' and ');
  const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
  const left = list.filter((p) => !chosen.includes(p));
  const top = [...list].sort((x, y) => y.save - x.save)[0] as Process;
  // The plan can bring less for a week than the study that the manager wants.
  const quicker = !inPlan && widest[0].save / widest[0].weeks > best.save / best.weeks;
  const [i1, i2, i3] = list as [Process, Process, Process];

  return {
    prompt: {
      text: `${pickFirm(rng)} has compared three processes with partners that are known for them. The figures of all firms rest on the same rules. For each process the team has found which part of the gap comes from ways of working that the firm can take over. The rest comes from size, place and customers.\n\nEach study needs weeks of one and the same team, one study after the other. Until the end of the year the team has **${have} weeks**. A study brings nothing unless it is carried out in full.\n\nThe office manager says: “We should begin with the ${widest[0].name.toLowerCase()}. There the gap is widest, at ${Math.round(widest[0].wide)}% of our cost.”\n\n(a) What would each study save in a year?\n(b) Which studies should the team carry out this year? Travel, training and software cost ${inr(cost)} in all, whichever are chosen. After how many months is this earned back?\n(c) Answer the office manager. Name two things that must be settled with a partner before the first visit.`,
      tables: [
        {
          head: ['Particulars', ...list.map((p) => p.name)],
          rows: [
            ['Partner', ...list.map((p) => cap(p.partner))],
            ['Cases a year in the firm', ...list.map((p) => num(p.n))],
            ['Cost of a case, firm', ...list.map((p) => inr(p.a))],
            ['Cost of a case, partner', ...list.map((p) => inr(p.b))],
            ['Part of the gap that can be closed', ...list.map((p) => `${p.s}%`)],
            ['Weeks of the team', ...list.map((p) => String(p.weeks))],
          ],
        },
      ],
    },
    conventions: ['Savings arise evenly over the year, from the end of the studies on. The partners stay as they are. The cost of the team itself is the same in any case.'],
    checkpoints: [
      rupeeCheck('s1', `${i1.name}: saving in a year`, i1.save, 'Gap of a case × cases of the firm × the part that can be closed.'),
      rupeeCheck('s2', `${i2.name}: saving in a year`, i2.save, 'Gap of a case × cases of the firm × the part that can be closed.'),
      rupeeCheck('s3', `${i3.name}: saving in a year`, i3.save, 'Gap of a case × cases of the firm × the part that can be closed.'),
      rupeeCheck('best', 'Yearly saving of the studies that you choose', best.save, `Try each study and each pair that fits into ${have} weeks.`, (o) => best.ids.reduce((t, i) => t + (o[`s${i + 1}`] ?? 0), 0)),
      plainCheck('months', 'Months until the cost is earned back', months, 'Cost ÷ saving of a month.', (o) => (12 * cost) / (o.best ?? NaN)),
    ],
    answer: [
      {
        text: '**(a) What each study would save**',
        tables: [
          {
            head: ['Particulars', ...list.map((p) => p.name)],
            rows: [
              ['Gap of a case (₹)', ...list.map((p) => `${num(p.a)} − ${num(p.b)} = ${num(p.a - p.b)}`)],
              ['Gap in per cent of the firm’s cost', ...list.map((p) => `${Math.round(p.wide)}%`)],
              ['Whole gap in a year (₹)', ...list.map((p) => num(p.n * (p.a - p.b)))],
              ['**Can be saved (₹)**', ...list.map((p) => `${p.s}%: **${num(p.save)}**`)],
              ['Weeks', ...list.map((p) => String(p.weeks))],
            ],
          },
        ],
      },
      {
        text: '**(b) Which studies?**',
        tables: [
          {
            caption: `All ways to use ${have} weeks`,
            head: ['Studies', 'Weeks', 'Fits?', 'Saving in a year (₹)'],
            rows: plans.map((p) => {
              const name = cap(names(p.ids.map((i) => list[i] as Process)));
              return [p === best ? `**${name}**` : name, String(p.weeks), p.weeks <= have ? 'Yes' : 'No', p === best ? `**${num(p.save)}**` : num(p.save)];
            }),
          },
        ],
      },
      {
        text: `**Choose ${names(chosen)}.** With ${best.weeks} of the ${have} weeks, no other choice that fits saves as much as ${inr(best.save)} a year. All three studies would need ${weeks} weeks. The cost is earned back after ${inr(cost)} ÷ (${inr(best.save)} ÷ 12) = **${months} months**. ${cap(names(left))} can follow next year.`,
      },
      {
        text: [
          '**(c) Answer to the office manager**',
          inPlan
            ? `1. **The ${widest[0].name.toLowerCase()} are in the plan, but not because of their ${Math.round(widest[0].wide)}%.** They are in it because of the ${inr(widest[0].save)} that ${widest[0].weeks} weeks bring. The per cent says nothing of the number of cases, nor of what can be closed.`
            : `1. **The widest gap is not the best place to begin.** The ${widest[0].name.toLowerCase()} would save ${inr(widest[0].save)} for ${widest[0].weeks} weeks of work. ${widest[0] === top ? 'This is the most for a single study, but it takes weeks in which the chosen studies save more together.' : `The ${top.name.toLowerCase()} alone would save ${inr(top.save)}.`} ${quicker ? `For each week the ${widest[0].name.toLowerCase()} would even bring more than the plan. But no choice that holds them brings as much in the ${have} weeks. ` : ''}The per cent says nothing of the number of cases, nor of what can be closed.`,
          `2. **Settle the exchange.** What will ${(chosen[0] as Process).partner} be asked, and what does it get to see in return? The questions go out before the visit.`,
          '3. **Settle secrecy.** Who may read the answers, and for what may they be used? Without this no partner will show figures that help.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `${i1.name}: ${inr(i1.save)}`),
      step(1, `${i2.name}: ${inr(i2.save)}`),
      step(1, `${i3.name}: ${inr(i3.save)}`),
      step(1, `Ways that fit into ${have} weeks compared`),
      step(1, `Choice: ${names(chosen)}, ${inr(best.save)} a year, and ${months} months`),
      step(1, 'Answer: money for the weeks of the team, and not per cent'),
      step(1, 'Two points to settle, such as exchange and secrecy'),
    ],
    watch: [
      'Take the cases of the firm, and only the part of the gap that can be closed.',
      'Look at pairs as well. The best single study need not be in the best plan.',
      'The months follow from the saving of the plan that you chose.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const have = grab(s, /team has \*\*(\d+) weeks/);
  const cost = grab(s, /software cost ₹ ([\d,]+) in all/);
  const p = [1, 2, 3].map((c) => ({ name: (s.prompt.tables?.[0]?.head[c] ?? '').toLowerCase(), save: at(s, 0, 1, c) * (at(s, 0, 2, c) - at(s, 0, 3, c)) * (at(s, 0, 4, c) / 100), weeks: at(s, 0, 5, c) }));
  // Every subset, by the bits of a number.
  let best = { save: 0, names: '' };
  for (let bits = 1; bits < 8; bits++) {
    const some = p.filter((_, i) => (bits >> i) % 2 === 1);
    const save = some.reduce((t, x) => t + x.save, 0);
    if (some.reduce((t, x) => t + x.weeks, 0) <= have && save > best.save) best = { save, names: some.map((x) => x.name).join(' and ') };
  }
  return allText(s).includes(`**Choose ${best.names}.**`) && agrees(s, { s1: p[0]?.save ?? NaN, s2: p[1]?.save ?? NaN, s3: p[2]?.save ?? NaN, best: best.save, months: (12 * cost) / best.save });
}

export const whereUnit = unitsFor('K26')(2, 'Three gaps, one team', 'What three studies would save, the best use of a team with few weeks, months until the cost is earned back, and an answer to a wrong first choice', { build: patient(build, 4000), verify });
