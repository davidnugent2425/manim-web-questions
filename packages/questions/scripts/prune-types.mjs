import { readFile, readdir, rm, rmdir, writeFile } from 'node:fs/promises';
import { extname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const typesDir = fileURLToPath(new URL('../dist/types', import.meta.url));
const retainedFiles = new Set([
  'packages/manim-web-questions/src/question.d.ts',
  'packages/questions/src/index.d.ts',
  'src/catalog.d.ts',
  'src/lib/lesson.d.ts',
  'src/lib/question.d.ts',
]);
const retainedDirectory = 'src/linear-algebra/lessons/';

const addJavaScriptExtension = (source) => {
  const addExtension = (_match, prefix, specifier, suffix) =>
    `${prefix}${extname(specifier) ? specifier : `${specifier}.js`}${suffix}`;

  return source
    .replace(/(from\s+['"])(\.\.?\/[^'"]+)(['"])/g, addExtension)
    .replace(/(import\(\s*['"])(\.\.?\/[^'"]+)(['"]\s*\))/g, addExtension);
};

const prune = async (directory) => {
  const entries = await readdir(directory, { withFileTypes: true });

  await Promise.all(
    entries.map(async (entry) => {
      const path = resolve(directory, entry.name);
      if (entry.isDirectory()) {
        await prune(path);
        if ((await readdir(path)).length === 0) await rmdir(path);
        return;
      }

      const file = relative(typesDir, path);
      if (!retainedFiles.has(file) && !file.startsWith(retainedDirectory)) {
        await rm(path);
        return;
      }

      const source = await readFile(path, 'utf8');
      const normalizedSource = addJavaScriptExtension(source);
      if (source !== normalizedSource) await writeFile(path, normalizedSource);
    }),
  );
};

await prune(typesDir);
