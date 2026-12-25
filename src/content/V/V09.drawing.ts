/** V09 drawing: a tree over two years with a way out after a poor year 1. The labels come from the pack. */
export interface TreeLabels { pay: string; good: string; poor: string; up: [string, string]; sell: string; on: [string, string]; ends: [string, string, string, string, string]; note: string }

export function treeWithWayOut(t: TreeLabels): string {
  const text = (x: number, y: number, s: string, bold = false) => `<text x="${x}" y="${y}"${bold ? ' font-weight="700"' : ''}>${s}</text>`;
  const lines = [
    'M31 113L141 64', 'M31 123L141 178', // year 1
    'M160 56L286 34', 'M160 64L286 86', // good branch
    'M159 177L286 152', 'M159 188L213 212', // square: sell, or go on
    'M230 213L286 204', 'M229 220L286 234', // behind “go on”
    'M176 203L186 191', 'M181 206L191 194', // crossed out
  ].join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 284"><g fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="22" cy="118" r="10"/><circle cx="150" cy="60" r="10"/><circle cx="221" cy="216" r="9"/><rect x="141" y="173" width="18" height="18" stroke-width="2.5"/><path d="${lines}"/></g><g fill="currentColor" font-size="12">${[
    text(8, 14, 'Today', true),
    text(104, 14, 'End of year 1', true),
    text(212, 14, 'End of year 2', true),
    text(320, 14, 'NPV', true),
    text(48, 122, t.pay),
    text(8, 68, t.good),
    text(8, 177, t.poor),
    text(176, 36, t.up[0]),
    text(176, 92, t.up[1]),
    text(176, 153, t.sell),
    text(162, 224, 'Go on'),
    text(232, 196, t.on[0]),
    text(232, 250, t.on[1]),
    ...([38, 90, 156, 208, 238] as const).map((y, i) => text(292, y, t.ends[i] as string)),
    text(8, 274, t.note),
  ].join('')}</g></svg>`;
}
