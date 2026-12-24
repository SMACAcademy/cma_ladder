/** The growth-share matrix for S09, in the colour of the text. High share stands on the left, as usual. */
const CELLS = [
  { x: 66, y: 26, name: 'Star', lines: ['leads, market booms', 'earns much, needs much'] },
  { x: 214, y: 26, name: 'Question mark', lines: ['small, market booms', 'earns little, needs much'] },
  { x: 66, y: 126, name: 'Cash cow', lines: ['leads, market is quiet', 'earns much, needs little'] },
  { x: 214, y: 126, name: 'Dog', lines: ['small, market is quiet', 'earns little, needs little'] },
] as const;

export function bcgPicture(): string {
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 248"><g fill="currentColor" font-size="13">'
    + '<text x="2" y="70">Growth</text><text x="2" y="87">high</text><text x="2" y="170">Growth</text><text x="2" y="187">low</text>'
    + '<text x="137" y="16" text-anchor="middle">Relative share high</text><text x="285" y="16" text-anchor="middle">low</text>'
    + CELLS.map((c) => `<rect x="${c.x}" y="${c.y}" width="142" height="94" rx="8" fill="currentColor" fill-opacity="0.05" stroke="currentColor" stroke-width="1.4"/>`
      + `<text x="${c.x + 71}" y="${c.y + 30}" text-anchor="middle" font-weight="700">${c.name}</text>`
      + c.lines.map((l, k) => `<text x="${c.x + 71}" y="${c.y + 54 + k * 18}" text-anchor="middle" font-size="11.5">${l}</text>`).join('')).join('')
    + '<text x="211" y="241" text-anchor="middle" font-size="12">Cash flows from the cash cow to the question mark.</text>'
    + '</g></svg>';
}

export const BCG_ALT = 'The BCG matrix with four cells. High growth: star with a high relative share, earning much and needing much; question mark with a low share, earning little and needing much. Low growth: cash cow with a high share, earning much and needing little; dog with a low share, earning little and needing little. Cash flows from the cash cow to the question mark.';
