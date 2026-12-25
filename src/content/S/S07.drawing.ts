/** Two drawings for S07, in the colour of the text: the five forces around an industry, and the value chain. */
const box = (x: number, y: number, w: number, h: number, lines: readonly string[], bold = 1, shade = 0.05) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="currentColor" fill-opacity="${shade}" stroke="currentColor" stroke-width="1.4"/>`
  + lines.map((l, i) => `<text x="${x + w / 2}" y="${y + h / 2 + 4.5 + (i - (lines.length - 1) / 2) * 16}" text-anchor="middle"${i < bold ? ' font-weight="700"' : ''}>${l}</text>`).join('');
const arrow = (x1: number, y1: number, x2: number, y2: number) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="currentColor" stroke-width="1.6" marker-end="url(#s07a)"/>`;

export function forcesPicture(): string {
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 300"><defs><marker id="s07a" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0L8 4L0 8z" fill="currentColor"/></marker></defs><g fill="currentColor" font-size="13">'
    + box(110, 4, 140, 56, ['New entrants', 'how easy to enter?'])
    + box(4, 112, 92, 76, ['Suppliers', 'can they raise', 'our costs?'])
    + box(126, 112, 108, 76, ['Rivalry', 'among firms in', 'the industry'], 1, 0.12)
    + box(264, 112, 92, 76, ['Buyers', 'can they press', 'our prices?'])
    + box(100, 240, 160, 56, ['Substitutes', 'same need, other trade'])
    + arrow(180, 60, 180, 109) + arrow(96, 150, 123, 150) + arrow(264, 150, 237, 150) + arrow(180, 240, 180, 191)
    + '</g></svg>';
}
export const FORCES_ALT = 'Rivalry among the firms of an industry stands in the middle. Four arrows point at it: new entrants from above, suppliers from the left, buyers from the right and substitutes from below.';

const SUPPORT = ['Firm infrastructure', 'Human resource management', 'Technology development', 'Procurement'];
const PRIMARY = [['Inbound', 'logistics'], ['Operations'], ['Outbound', 'logistics'], ['Marketing', 'and sales'], ['Service']];
export function chainPicture(): string {
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 236"><g fill="currentColor" font-size="12.5">'
    + '<path d="M4 20H308L356 118L308 216H4z" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-width="1.4"/>'
    + '<text x="4" y="13">Support activities</text><text x="4" y="232">Primary activities</text>'
    + SUPPORT.map((s, i) => `<path d="M4 ${20 + (i + 1) * 25}H${308 + (i + 1) * 12.2}" stroke="currentColor"/><text x="156" y="${37 + i * 25}" text-anchor="middle">${s}</text>`).join('')
    + PRIMARY.map((p, i) => `${i > 0 ? `<path d="M${4 + i * 62} 120V216" stroke="currentColor"/>` : ''}${p.map((l, k) => `<text x="${35 + i * 62}" y="${172 + (k - (p.length - 1) / 2) * 15}" text-anchor="middle" font-size="11.5">${l}</text>`).join('')}`).join('')
    + '<path d="M314 120V204" stroke="currentColor"/><text x="330" y="146" text-anchor="middle" font-size="10.5" transform="rotate(-90 330 146)">Margin</text>'
    + '</g></svg>';
}
export const CHAIN_ALT = 'An arrow that points to the right. Its upper half has four support activities one above the other: firm infrastructure, human resource management, technology development and procurement. Its lower half has five primary activities side by side: inbound logistics, operations, outbound logistics, marketing and sales, and service. The tip of the arrow is the margin.';
