/** Picture for S17: the funnel of the worked example, from showings to buyers, with the cost at each step. */
export const FUNNEL = { reach: 40_000, shown: 100_000, clicks: 2000, buyers: 80, cost: 24_000, price: 1200, margin: 450 } as const;

const n = (x: number) => x.toLocaleString('en-IN');

export function funnelPicture(): string {
  const f = FUNNEL;
  const steps = [
    { name: 'Impressions', value: n(f.shown), side: `${n(f.reach)} people`, half: 118 },
    { name: 'Clicks', value: n(f.clicks), side: `₹ ${f.cost / f.clicks} a click`, half: 82 },
    { name: 'Buyers', value: n(f.buyers), side: `₹ ${f.cost / f.buyers} a buyer`, half: 50 },
  ];
  const rates = [`${(f.clicks / f.shown) * 100}% click`, `${(f.buyers / f.clicks) * 100}% buy`];
  const out: string[] = [];
  steps.forEach((s, i) => {
    const y = 8 + i * 92;
    const low = s.half - 14;
    out.push(`<path d="M${122 - s.half} ${y}H${122 + s.half}L${122 + low} ${y + 56}H${122 - low}Z" fill="currentColor" fill-opacity="${0.08 + i * 0.08}" stroke="currentColor"/>`);
    out.push(`<text x="122" y="${y + 24}" text-anchor="middle">${s.name}</text><text x="122" y="${y + 44}" text-anchor="middle" font-weight="700" font-size="15">${s.value}</text>`);
    out.push(`<text x="252" y="${y + 33}">${s.side}</text>`);
    if (i < 2) out.push(`<path d="M122 ${y + 60}V${y + 84}m-5 -7l5 7l5 -7" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="136" y="${y + 78}" font-weight="700">${rates[i]}</text>`);
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 256"><g fill="currentColor" font-size="13">${out.join('')}</g></svg>`;
}

export const FUNNEL_ALT = 'A funnel with three steps. 1,00,000 impressions, shown to 40,000 people. 2% click, which makes 2,000 clicks at ₹ 12 each. 4% of these buy, which makes 80 buyers at ₹ 300 each.';
