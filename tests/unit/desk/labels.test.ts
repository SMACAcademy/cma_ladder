import { describe, expect, it } from 'vitest';
import { DESK_PAPERS, deskUnits } from '@/desk';
import { deskSheet } from '@/desk/desk';

/** The screen writes "(units)" after a figure counted in units, so a figure in hours, kilograms or people is not one. */
const OTHER_MEASURE = /\b(hours?|kg|km|kilomet\w+|tonne\w*|litres?|days?|weeks?|months|years|staff|workers?|employees|rate)\b/i;

/** When or for how long, as in "stock at the end of week 9" or "output of a working day": this does not say what is counted. */
const WHEN = /\b(in a day|of a (working )?day|(at the end )?of (all weeks|week \d+|the \w+ months))\b/i;

describe('labels of the figures typed at the Answer Desk', () => {
  it.each(DESK_PAPERS)('%s: a figure said to be in units is not in some other measure', async (paper) => {
    const wrong = (await deskUnits(paper)).flatMap((unit) =>
      deskSheet(unit, 3).checkpoints.filter((c) => c.unit === 'units' && OTHER_MEASURE.test(c.label.replace(WHEN, ''))).map((c) => `${unit.id}: ${c.label}`),
    );
    expect(wrong).toEqual([]);
  });
});
