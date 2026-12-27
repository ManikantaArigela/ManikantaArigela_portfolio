import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const files = ['index.html', 'styles.css', 'script.js'];

for (const file of files) {
  await fs.copyFile(path.join(root, 'src', file), path.join(root, file));
}

const sizes = await Promise.all(files.map(async (file) => {
  const stat = await fs.stat(path.join(root, file));
  return `${file} ${(stat.size / 1024).toFixed(1)} kB`;
}));

console.log(`Built ${sizes.join(', ')}`);
