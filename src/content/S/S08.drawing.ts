/** The SWOTC matrix for S08, in the colour of the text. */
const CELLS = [
  { x: 64, y: 26, name: 'Strengths', lines: ['what the firm has', 'or does better'] },
  { x: 212, y: 26, name: 'Weaknesses', lines: ['what it lacks', 'or does worse'] },
  { x: 64, y: 126, name: 'Opportunities', lines: ['changes that', 'can help'] },
  { x: 212, y: 126, name: 'Threats', lines: ['or challenges:', 'changes that can harm'] },
] as const;

export function matrixPicture(): string {
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 226"><g fill="currentColor" font-size="13">'
    + '<text x="135" y="16" text-anchor="middle">Helpful</text><text x="283" y="16" text-anchor="middle">Harmful</text>'
    + '<text x="4" y="78">Inside</text><text x="4" y="178">Outside</text>'
    + CELLS.map((c, i) => `<rect x="${c.x}" y="${c.y}" width="144" height="96" rx="8" fill="currentColor" fill-opacity="${i < 2 ? 0.1 : 0.04}" stroke="currentColor" stroke-width="1.4"/>`
      + `<text x="${c.x + 72}" y="${c.y + 32}" text-anchor="middle" font-weight="700">${c.name}</text>`
      + c.lines.map((l, k) => `<text x="${c.x + 72}" y="${c.y + 54 + k * 17}" text-anchor="middle">${l}</text>`).join('')).join('')
    + '</g></svg>';
}

export const MATRIX_ALT = 'A square of four cells. Upper row, inside the firm: strengths, which help, and weaknesses, which harm. Lower row, outside the firm: opportunities, which help, and threats or challenges, which harm.';
