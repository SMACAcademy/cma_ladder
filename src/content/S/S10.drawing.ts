/** The five steps of strategic planning with the feedback loop, for S10, in the colour of the text. */
const box = (x: number, y: number, w: number, lines: string[]) =>
  `<rect x="${x}" y="${y}" width="${w}" height="44" rx="8" fill="currentColor" fill-opacity="0.05" stroke="currentColor" stroke-width="1.4"/>`
  + lines.map((l, i) => `<text x="${x + w / 2}" y="${y + (lines.length === 1 ? 27 : 19 + i * 16)}" text-anchor="middle">${l}</text>`).join('');
const arrow = (x1: number, y1: number, x2: number, y2: number) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2 - 6}" stroke="currentColor" stroke-width="1.4"/><path d="M${x2 - 4} ${y2 - 8} L${x2} ${y2 - 1} L${x2 + 4} ${y2 - 8} Z" fill="currentColor"/>`;

export function stepsPicture(): string {
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 298"><g fill="currentColor" font-size="13">'
    + box(70, 6, 200, ['1. Mission and major goals'])
    + arrow(120, 50, 85, 78) + arrow(220, 50, 255, 78)
    + box(6, 78, 158, ['2. External analysis', 'opportunities, threats'])
    + box(176, 78, 158, ['3. Internal analysis', 'strengths, weaknesses'])
    + arrow(85, 122, 120, 150) + arrow(255, 122, 220, 150)
    + box(70, 150, 200, ['4. Choice of strategies'])
    + arrow(170, 194, 170, 222)
    + box(70, 222, 200, ['5. Implementation'])
    + '<path d="M270 244 H348 V28 H278" fill="none" stroke="currentColor" stroke-width="1.4" stroke-dasharray="5 4"/><path d="M279 24 L271 28 L279 32 Z" fill="currentColor"/>'
    + '<text x="348" y="288" text-anchor="end">Feedback: results go into the next round</text>'
    + '</g></svg>';
}

export const STEPS_ALT = 'Five boxes. Mission and major goals lead to external analysis of opportunities and threats and to internal analysis of strengths and weaknesses. Both lead to the choice of strategies, and this to implementation. A dashed line leads back from implementation to the mission: feedback for the next round.';
