import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { expect, test } from '@playwright/test';

/** Every drawing of every lesson: any text in a pack that is an SVG. */
async function drawings(): Promise<{ id: string; svg: string }[]> {
  const found = new Map<string, string>();
  const walk = (id: string, value: unknown): void => {
    if (typeof value === 'string') {
      if (value.startsWith('<svg')) found.set(value, id);
    } else if (value !== null && typeof value === 'object') {
      for (const inner of Object.values(value)) walk(id, inner);
    }
  };
  for (const letter of readdirSync('src/content').filter((d) => /^[A-Z]$/.test(d))) {
    for (const file of readdirSync(`src/content/${letter}`).filter((f) => /^[A-Z]\d\d\.pack\.ts$/.test(f))) {
      const loaded = (await import(pathToFileURL(resolve('src/content', letter, file)).href)) as { pack: unknown };
      walk(file.slice(0, 3), loaded.pack);
    }
  }
  return [...found].map(([svg, id]) => ({ id, svg }));
}

test('no word in a lesson drawing is crossed by a line, covered by another word or cut off', async ({ page }, info) => {
  test.skip(info.project.name !== 'laptop', 'a drawing has the same shape on every screen');
  const all = await drawings();
  expect(all.length).toBeGreaterThan(20);
  // Only the page's styles and font are wanted. With its scripts, the app would draw itself again over the drawings.
  await page.route(/\.js(\?|$)/, (route) => route.abort());
  await page.goto('/');
  await page.evaluate(async (list) => {
    // The page keeps the app's own font, so that words are as wide as a learner sees them.
    document.body.innerHTML = list.map((d) => `<div data-topic="${d.id}" style="width:340px">${d.svg}</div>`).join('');
    // Asked for by name: on a slow computer `fonts.ready` alone can answer before the font is on its way.
    const family = getComputedStyle(document.body).fontFamily;
    await Promise.all([400, 600, 700].map((weight) => document.fonts.load(`${weight} 12px ${family}`)));
    await document.fonts.ready;
  }, all);
  const faults = await page.evaluate(() => {
    const out: string[] = [];
    const seen = document.querySelectorAll('div[data-topic] > svg').length;
    for (const div of document.querySelectorAll<HTMLElement>('div[data-topic]')) {
      const svg = div.querySelector('svg') as SVGSVGElement;
      const back = (svg.getScreenCTM() as DOMMatrix).inverse();
      const view = svg.viewBox.baseVal;
      const words = [...svg.querySelectorAll('text')].map((text) => {
        const r = text.getBoundingClientRect();
        const [a, b] = [new DOMPoint(r.left, r.top).matrixTransform(back), new DOMPoint(r.right, r.bottom).matrixTransform(back)];
        const tall = b.y - a.y;
        // The letters themselves, without the empty strips above and below them.
        return { name: text.textContent ?? '', left: a.x + 1.5, right: b.x - 1.5, top: a.y + tall * 0.28, bottom: b.y - tall * 0.26 };
      });
      const say = (fault: string) => out.push(`${div.dataset.topic}: ${fault}`);
      words.forEach((w, i) => {
        if (w.left < view.x || w.right > view.x + view.width || w.top < view.y || w.bottom > view.y + view.height) say(`"${w.name}" is cut off`);
        for (const o of words.slice(i + 1)) if (w.left < o.right && o.left < w.right && w.top < o.bottom && o.top < w.bottom) say(`"${w.name}" and "${o.name}" overlap`);
      });
      for (const shape of svg.querySelectorAll<SVGGeometryElement>('path,line,polyline,polygon,rect,circle,ellipse')) {
        const style = getComputedStyle(shape);
        // A faint line, such as the grid of a chart, may run behind a word.
        const strength = Number(style.strokeOpacity) * Number(style.opacity) * Number(getComputedStyle(shape.parentElement as Element).opacity);
        if (shape.closest('defs') !== null || style.stroke === 'none' || strength < 0.5) continue;
        const toDrawing = (svg.getCTM() as DOMMatrix).inverse().multiply(shape.getCTM() as DOMMatrix);
        const hit = new Set<string>();
        for (let at = 0; at <= shape.getTotalLength(); at += 0.8) {
          const p = shape.getPointAtLength(at).matrixTransform(toDrawing);
          for (const w of words) if (p.x > w.left && p.x < w.right && p.y > w.top && p.y < w.bottom) hit.add(w.name);
        }
        for (const name of hit) say(`a line crosses "${name}"`);
      }
    }
    return { out, seen, font: document.fonts.check('12px ' + getComputedStyle(document.body).fontFamily) };
  });
  expect(faults.seen).toBe(all.length);
  expect(faults.font).toBe(true);
  expect(faults.out).toEqual([]);
});
