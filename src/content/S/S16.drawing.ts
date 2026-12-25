/** Two pictures for S16: what the user of each cloud service looks after, and AI, machine learning and deep learning one inside the other. */
const LAYERS = ['Own data', 'Program', 'Tools, system', 'Server, storage'] as const;

/** For each service: how many of the layers, from the top, the user looks after. */
export const CLOUD_COLUMNS = [
  { name: 'Own', user: 4 },
  { name: 'IaaS', user: 3 },
  { name: 'PaaS', user: 2 },
  { name: 'SaaS', user: 1 },
] as const;

export const NESTED = ['Artificial intelligence', 'Machine learning', 'Deep learning'] as const;

export function toolsPicture(): string {
  const out: string[] = ['<text x="4" y="16" font-weight="700" font-size="14">Who looks after what?</text>'];
  CLOUD_COLUMNS.forEach((c, i) => {
    const x = 100 + i * 65;
    out.push(`<text x="${x + 29}" y="40" text-anchor="middle" font-weight="700">${c.name}</text>`);
    LAYERS.forEach((_, r) => {
      const mine = r < c.user;
      const y = 48 + r * 32;
      out.push(`<rect x="${x}" y="${y}" width="58" height="27" rx="3" fill="currentColor" fill-opacity="${mine ? 0.2 : 0.02}" stroke="currentColor"${mine ? '' : ' stroke-dasharray="4 3"'}/><text x="${x + 29}" y="${y + 18}" text-anchor="middle" font-size="12">${mine ? 'you' : 'provider'}</text>`);
    });
  });
  LAYERS.forEach((l, r) => out.push(`<text x="4" y="${66 + r * 32}">${l}</text>`));
  out.push('<text x="4" y="206" font-weight="700" font-size="14">One inside the other</text>');
  NESTED.forEach((n, i) => {
    const pad = i * 28;
    out.push(`<rect x="${4 + pad}" y="${218 + i * 30}" width="${352 - pad * 2}" height="${116 - i * 38}" rx="14" fill="currentColor" fill-opacity="0.07" stroke="currentColor"/><text x="180" y="${238 + i * 30}" text-anchor="middle"${i === 0 ? ' font-weight="700"' : ''}>${n}</text>`);
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 340"><g fill="currentColor" font-size="13">${out.join('')}</g></svg>`;
}

export const TOOLS_ALT = 'Above: a table of who looks after what. With own machines, the user looks after data, program, tools and system, and server. With IaaS, the provider looks after server and storage. With PaaS, the provider also looks after tools and system. With SaaS, the provider looks after everything except the user’s own data. Below: deep learning lies inside machine learning, and machine learning lies inside artificial intelligence.';
