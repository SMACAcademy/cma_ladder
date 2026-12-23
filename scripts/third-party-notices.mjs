// Writes THIRD-PARTY-NOTICES.txt (and the copy the site serves) from the licences of the packages whose code ships.
// Run it after changing a dependency: node scripts/third-party-notices.mjs
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const SHIPPED = ['next', 'react', 'react-dom', 'scheduler', 'dexie', 'zod', '@swc/helpers'];
const line = '-'.repeat(78);
const parts = [
  'THIRD-PARTY NOTICES',
  '',
  'CMA Ladder is built with the software and fonts below. Each stays under its own licence.',
];
for (const name of SHIPPED) {
  const dir = `node_modules/${name}`;
  const { version, license } = JSON.parse(readFileSync(`${dir}/package.json`, 'utf8'));
  parts.push('', line, `${name} ${version} (${license})`, line, '');
  for (const file of ['NOTICE', 'LICENSE', 'license.md', 'LICENSE.md']) {
    if (existsSync(`${dir}/${file}`)) {
      parts.push(readFileSync(`${dir}/${file}`, 'utf8').replace(/\r\n/g, '\n').trim(), '');
      if (file !== 'NOTICE') break;
    }
  }
}
parts.push('', line, 'Fonts: Inter and Outfit (SIL Open Font License 1.1)', line, '', readFileSync('public/fonts/OFL.txt', 'utf8').replace(/\r\n/g, '\n').trim(), '');
const text = parts.join('\n');
writeFileSync('THIRD-PARTY-NOTICES.txt', text);
writeFileSync('public/third-party-notices.txt', text);
console.log(`THIRD-PARTY-NOTICES.txt: ${SHIPPED.length} packages and 2 fonts, ${text.length} characters`);
