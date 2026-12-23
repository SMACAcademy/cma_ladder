import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { PAPER_IDS } from '@/content/courseMap';
import { packOutline } from '@/content/outlineWire';
import type { GeneratedOutline, Outline } from '@/content/types';
import { TOPIC_MARKER_PREFIX } from '../../../scripts/build-sw.mjs';
import { generateCatalogue } from '../../../scripts/catalogue';

const FIXTURE = fileURLToPath(new URL('../../fixtures/content-root', import.meta.url));

let work: string;
let root: string;
let out: string;

beforeEach(() => {
  work = mkdtempSync(join(tmpdir(), 'catalogue-test-'));
  root = join(work, 'root');
  out = join(work, 'out');
  cpSync(FIXTURE, root, { recursive: true });
});

afterEach(() => {
  rmSync(work, { recursive: true, force: true });
});

const read = (name: string) => readFileSync(join(out, name), 'utf8');
/** The fixture's one topic is in Paper 2; the other papers are empty. */
const fixtureTopics = (outline: GeneratedOutline) => outline.courses.find((c) => c.id === 'P02')!.units[0]!.topics;

describe('generateCatalogue', () => {
  it('also writes the packed outline into the public folder when asked, without summaries', async () => {
    const pub = join(work, 'public');
    const outline = await generateCatalogue(root, out, pub);
    writeFileSync(join(pub, 'outline.json'), 'the file of the old form, brought back by a merge');
    await generateCatalogue(root, out, pub);
    expect(existsSync(join(pub, 'outline.json'))).toBe(false);
    const served = readFileSync(join(pub, 'outline.2.json'), 'utf8');
    expect(served).toBe(`${JSON.stringify(packOutline(outline))}\n`);
    expect(served).not.toContain(fixtureTopics(outline)[0]!.summary);
    expect(existsSync(join(work, 'nowhere'))).toBe(false);
  });

  it('writes outline with topic counts', async () => {
    const outline = await generateCatalogue(root, out);
    expect(JSON.parse(read('outline.json'))).toEqual(outline);

    expect(outline.courses.map((c) => c.id)).toEqual([...PAPER_IDS]);
    expect(outline.courses.filter((c) => c.units.length > 0).map((c) => c.id)).toEqual(['P02']);

    const accounting = outline.courses.find((c) => c.id === 'P02')!;
    expect(accounting.units).toHaveLength(1);
    const unit = accounting.units[0]!;
    expect(unit).toMatchObject({ id: 'A99U1', title: 'Fixture unit' });
    expect(unit.topics).toEqual([
      {
        id: 'A99',
        title: 'Fixture topic',
        summary: 'A minimal valid pack used by the catalogue tests.',
        order: 1,
        levels: [
          { id: 'A99.L01', kind: 'lesson', title: 'Lesson' },
          { id: 'A99.L02', kind: 'cards', title: 'Cards' },
          { id: 'A99.L03', kind: 'recognition', title: 'Recognition' },
        ],
        concepts: [
          { id: 'c1', title: 'First idea' },
          { id: 'c2', title: 'Second idea' },
          { id: 'c3', title: 'Third idea' },
          { id: 'c4', title: 'Fourth idea' },
          { id: 'c5', title: 'Fifth idea' },
        ],
        counts: { concepts: 5, cards: 12, handwritten: 1, templates: 1 },
      },
    ]);
  });

  it('writes a catalogue that lazy-loads the pack and templates by topic id through one topic module', async () => {
    await generateCatalogue(root, out);
    const text = read('catalogue.ts');
    expect(text).toContain('A99:');
    expect(text).toContain("pack: () => import('./topics/A99'),");
    expect(text).toContain("templates: () => import('./topics/A99'),");
    expect(text).toContain("export const allTopicIds: string[] = ['A99'];");
    expect(text).not.toContain('\\');

    const topic = read('topics/A99.ts');
    expect(topic).toMatch(/export \{ pack \} from '[^']*content\/A\/A99\.pack';/);
    expect(topic).toMatch(/export \{ templates \} from '[^']*generators\/A\/A99';/);
    expect(topic).not.toContain('\\');
  });

  it('marks each topic module with the string the service worker build looks for', async () => {
    await generateCatalogue(root, out);
    expect(read('topics/A99.ts')).toContain(`export const topicModule = '${TOPIC_MARKER_PREFIX}A99';`);
  });

  describe('written units for the Answer Desk', () => {
    const DESK = join('src', 'desk', 'P02');
    const unit = (over = '') => `{ id: 'A99.d1', topicId: 'A99', paperId: 'P02', build: () => null, verify: () => true, ${over} }`;
    const writeDesk = (file: string, source: string) => {
      mkdirSync(join(root, DESK), { recursive: true });
      writeFileSync(join(root, DESK, file), source);
    };

    it('loads them through a module of their own, marked as the topic’s, so no lesson carries them', async () => {
      writeDesk('A99.ts', `export const units = [${unit()}];`);
      writeDesk('A99.kit.ts', 'export const helper = 1;');
      await generateCatalogue(root, out);
      const text = read('catalogue.ts');
      expect(text).toContain("desk: () => import('./topics/A99.desk'),");
      expect(text).toContain("export const deskTopics: Partial<Record<CourseId, string[]>> = { P02: ['A99'] };");
      const desk = read('topics/A99.desk.ts');
      expect(desk).toContain(`export const topicModule = '${TOPIC_MARKER_PREFIX}A99';`);
      expect(desk).toMatch(/export \{ units \} from '[^']*desk\/P02\/A99';/);
      expect(read('topics/A99.ts')).not.toContain('desk');

      rmSync(join(root, DESK), { recursive: true });
      await generateCatalogue(root, out);
      expect(existsSync(join(out, 'topics', 'A99.desk.ts'))).toBe(false);
      expect(read('catalogue.ts')).not.toContain('desk:');
      expect(read('catalogue.ts')).toContain('deskTopics: Partial<Record<CourseId, string[]>> = {};');
    });

    it.each([
      ['a unit of another topic', 'A99.ts', `[${unit("topicId: 'A98'")}]`, /src\/desk\/P02\/A99\.ts: units\[0\].*A98/],
      ['a unit of another paper', 'A99.ts', `[${unit("paperId: 'P03'")}]`, /src\/desk\/P02\/A99\.ts: units\[0\].*P03/],
      ['a file with no units', 'A99.ts', '[]', /src\/desk\/P02\/A99\.ts: must export 'units'/],
      ['a file whose topic does not exist', 'A97.ts', `[${unit()}]`, /src\/desk\/P02\/A97\.ts: no topic 'A97' in P02/],
    ])('fails on %s', async (_what, file, units, message) => {
      writeDesk(file, `export const units = ${units};`);
      await expect(generateCatalogue(root, out)).rejects.toThrow(message);
    });
  });

  it('uses relative POSIX import paths from the output directory', async () => {
    const generated = join(root, 'src', 'generated');
    await generateCatalogue(root, generated);
    const text = readFileSync(join(generated, 'topics', 'A99.ts'), 'utf8');
    expect(text).toContain("from '../../content/A/A99.pack';");
    expect(text).toContain("from '../../generators/A/A99';");
    expect(readFileSync(join(generated, 'catalogue.ts'), 'utf8')).toContain("import type { CourseId, TopicPack } from '../content/types';");
  });

  it('removes topic modules of topics that no longer exist, and leaves other files alone', async () => {
    mkdirSync(join(out, 'topics'), { recursive: true });
    writeFileSync(join(out, 'topics', 'A50.ts'), 'stale');
    writeFileSync(join(out, 'topics', 'notes.md'), 'kept');
    await generateCatalogue(root, out);
    expect(existsSync(join(out, 'topics', 'A50.ts'))).toBe(false);
    expect(existsSync(join(out, 'topics', 'A99.ts'))).toBe(true);
    expect(read('topics/notes.md')).toBe('kept');
  });

  it('writes LF line endings and a trailing newline, deterministically', async () => {
    const first = await generateCatalogue(root, out);
    const files = ['outline.json', 'catalogue.ts', 'topics/A99.ts'].map(read);
    for (const f of files) {
      expect(f).not.toContain('\r');
      expect(f.endsWith('\n')).toBe(true);
      expect(f.endsWith('\n\n')).toBe(false);
    }
    const second = await generateCatalogue(root, out);
    expect(second).toEqual(first);
    expect(['outline.json', 'catalogue.ts', 'topics/A99.ts'].map(read)).toEqual(files);
    expect(first.generatedAt).toMatch(/^content-[0-9a-f]{12}$/);
  });

  it('changes generatedAt when the content changes', async () => {
    const a = await generateCatalogue(root, out);
    // A second copy: modules are cached per path, so edits need a fresh location.
    const edited = join(work, 'edited');
    cpSync(FIXTURE, edited, { recursive: true });
    const packFile = join(edited, 'src', 'content', 'A', 'A99.pack.ts');
    writeFileSync(packFile, readFileSync(packFile, 'utf8').replace("title: 'Fixture topic'", "title: 'Renamed topic'"));
    const b = await generateCatalogue(edited, out);
    expect(b.generatedAt).not.toBe(a.generatedAt);
  });

  it('handles a root with no topics', async () => {
    const empty = join(work, 'empty');
    mkdirSync(empty);
    const outline = await generateCatalogue(empty, out);
    expect(outline.courses.map((c) => c.id)).toEqual([...PAPER_IDS]);
    expect(outline.courses.every((c) => c.units.length === 0)).toBe(true);
    const text = read('catalogue.ts');
    expect(text).toContain('export const catalogue: Record<string, CatalogueEntry> = {};');
    expect(text).toContain('export const allTopicIds: string[] = [];');
  });

  it('gives a pack with no generator file zero templates', async () => {
    rmSync(join(root, 'src', 'generators'), { recursive: true });
    const packFile = join(root, 'src', 'content', 'A', 'A99.pack.ts');
    writeFileSync(packFile, readFileSync(packFile, 'utf8').replace("templateIds: ['A99.simple-tf'], ", ''));
    const outline = await generateCatalogue(root, out);
    expect(fixtureTopics(outline)[0]!.counts.templates).toBe(0);
    expect(read('topics/A99.ts')).toContain('export const templates: Template[] = [];');
    expect(read('topics/A99.ts')).not.toContain('generators/A/A99');
  });

  it('ignores helper files that are not topic files', async () => {
    writeFileSync(join(root, 'src', 'generators', 'A', 'A99.shared.ts'), 'throw new Error("must not be imported");\n');
    writeFileSync(join(root, 'src', 'content', 'A', 'notes.ts'), 'throw new Error("must not be imported");\n');
    const outline = await generateCatalogue(root, out);
    expect(fixtureTopics(outline)).toHaveLength(1);
  });

  it('fails when a generator file has no pack', async () => {
    rmSync(join(root, 'src', 'content', 'A', 'A99.pack.ts'));
    await expect(generateCatalogue(root, out)).rejects.toThrow(/A99\.ts.*no pack/s);
  });

  it('fails with readable paths when a pack is invalid, and writes nothing', async () => {
    const packFile = join(root, 'src', 'content', 'A', 'A99.pack.ts');
    writeFileSync(packFile, readFileSync(packFile, 'utf8').replace("conceptId: `c${(i % 5) + 1}`", "conceptId: 'c9'"));
    const run = generateCatalogue(root, out);
    await expect(run).rejects.toThrow(/A99\.pack\.ts/);
    await expect(run).rejects.toThrow(/cards\[0\]\.conceptId: unknown concept 'c9'/);
    expect(() => read('outline.json')).toThrow();
    expect(existsSync(join(out, 'topics'))).toBe(false);
  });

  it('fails when the pack does not match its file name or folder', async () => {
    cpSync(join(root, 'src', 'content', 'A', 'A99.pack.ts'), join(root, 'src', 'content', 'A', 'A98.pack.ts'));
    await expect(generateCatalogue(root, out)).rejects.toThrow(/A98\.pack\.ts.*topic\.id 'A99'/s);
  });

  it('fails when a level names a template the topic does not have', async () => {
    const packFile = join(root, 'src', 'content', 'A', 'A99.pack.ts');
    writeFileSync(packFile, readFileSync(packFile, 'utf8').replace("templateIds: ['A99.simple-tf']", "templateIds: ['A99.missing']"));
    await expect(generateCatalogue(root, out)).rejects.toThrow(/ladder\[2\]\.source\.templateIds\[0\]: unknown template 'A99\.missing'/);
  });

  it('fails when a template belongs to another topic or has a badly formed id', async () => {
    const genFile = join(root, 'src', 'generators', 'A', 'A99.ts');
    writeFileSync(genFile, readFileSync(genFile, 'utf8').replace("topicId: 'A99'", "topicId: 'A98'").replace("id: 'A99.simple-tf'", "id: 'simple'"));
    await expect(generateCatalogue(root, out)).rejects.toThrow(/templates\[0\]\.id: 'simple' must start with 'A99\.'/);
    await expect(generateCatalogue(root, out)).rejects.toThrow(/templates\[0\]\.topicId: 'A98' must be 'A99'/);
  });

  it('orders topics as the course map places them, an unplaced one last', async () => {
    const dir = join(root, 'src', 'content', 'A');
    const base = readFileSync(join(dir, 'A99.pack.ts'), 'utf8');
    const make = (id: string, unitId: string) =>
      base
        .replaceAll("'A99'", `'${id}'`)
        .replaceAll('A99.', `${id}.`)
        .replaceAll('hw:A99:', `hw:${id}:`)
        .replace(`templateIds: ['${id}.simple-tf'], `, '')
        .replace("unitId: 'A99U1'", `unitId: '${unitId}'`);
    writeFileSync(join(dir, 'A10.pack.ts'), make('A10', 'P02-M2'));
    writeFileSync(join(dir, 'A06.pack.ts'), make('A06', 'P02-M1'));
    writeFileSync(join(dir, 'A07.pack.ts'), make('A07', 'P02-M1'));
    const outline: Outline = await generateCatalogue(root, out);
    const units = outline.courses.find((c) => c.id === 'P02')!.units;
    expect(units.map((u) => u.id)).toEqual(['P02-M1', 'P02-M2', 'A99U1']);
    // Module 1 teaches the bank reconciliation statement (A07) before the rectification of errors (A06).
    expect(units[0]!.topics.map((t) => [t.id, t.order])).toEqual([['A07', 1], ['A06', 2]]);
    expect(read('catalogue.ts')).toContain("export const allTopicIds: string[] = ['A07', 'A06', 'A10', 'A99'];");
  });
});
