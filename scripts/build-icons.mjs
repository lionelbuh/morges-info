/**
 * Writes public/favicon.svg from the flag of Morges (src/site/flag.js), with a thin outline that keeps
 * the white flag visible on light browser tabs, then generates the home-screen icons without that outline:
 *   public/apple-touch-icon.png (180 px, iPhone / iPad), public/icon-192.png and public/icon-512.png (Android).
 *
 * Usage: npm run icons   (after changing src/site/flag.js)
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import sharp from 'sharp';
import { flagSvg } from '../src/site/flag.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
writeFileSync(path.join(root, 'public/favicon.svg'), `${flagSvg({ outline: '#1c1b19', outlineWidth: 2.5 })}\n`);
// phones add their own frame: no outline on the home-screen icons
const svg = flagSvg();

for (const [file, size] of [['apple-touch-icon.png', 180], ['icon-192.png', 192], ['icon-512.png', 512]]) {
  await sharp(Buffer.from(svg), { density: 72 * (size / 100) })
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toFile(path.join(root, 'public', file));
}
console.log('Icons written to public/.');
