/** V34: the beta of the shares rises with debt, while the asset beta of 0.9 stays. The peer and the project of the lesson are marked. */
export const LINE = { asset: 0.9, tax: 0.25, points: [{ name: 'project 1.125', x: 1 / 3 }, { name: 'peer 1.35', x: 2 / 3 }] } as const;
export const shareBeta = (x: number): number => LINE.asset * (1 + (1 - LINE.tax) * x);
const px = (n: number) => Math.round(n * 10) / 10;
const X = (x: number) => px(52 + 260 * x);
const Y = (b: number) => px(190 - 100 * b);
const text = (x: number, y: number, words: string, anchor = 'middle', extra = '') => `<text x="${x}" y="${y}" text-anchor="${anchor}"${extra}>${words}</text>`;

export const gearedLine =
  '<svg viewBox="0 0 360 232" role="img" xmlns="http://www.w3.org/2000/svg">' +
  `<g fill="none" stroke="currentColor"><path d="M${X(0)} 28V${Y(0)}H330" stroke-width="1.5"/><path d="M${X(0)} ${Y(shareBeta(0))}L${X(1)} ${Y(shareBeta(1))}" stroke-width="2.5"/><path d="M${X(0)} ${Y(LINE.asset)}H${X(1)}" stroke-width="1.5" stroke-dasharray="5 4"/></g>` +
  `<g fill="currentColor">${LINE.points.map((p) => `<circle cx="${X(p.x)}" cy="${Y(shareBeta(p.x))}" r="4"/>`).join('')}</g>` +
  `<g fill="currentColor" font-size="12">${text(8, 18, 'Beta of the shares', 'start')}${[0, 0.5, 1, 1.5].map((b, i) => text(44, Y(b) + 4, ['0', '0.5', '1.0', '1.5'][i] as string, 'end')).join('')}` +
  `${['0', '1 : 3', '2 : 3', '1 : 1'].map((t, i) => text(X(i / 3), 206, t)).join('')}${text(182, 225, 'Debt : equity')}` +
  `${text(X(1 / 3) - 6, 60, LINE.points[0].name, 'middle', ' font-weight="700"')}${text(X(2 / 3) - 8, 37, LINE.points[1].name, 'middle', ' font-weight="700"')}` +
  `${text(262, 84, 'risk from debt')}${text(182, 150, 'risk of the business')}${text(60, 116, 'asset beta 0.9', 'start')}</g></svg>`;
