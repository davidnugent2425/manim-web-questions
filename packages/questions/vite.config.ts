import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import packageMetadata from './package.json' with { type: 'json' };

const lessonEntries = Object.fromEntries(
  Object.keys(packageMetadata.exports)
    .filter((exportPath) => exportPath.startsWith('./linear-algebra/'))
    .map((exportPath) => {
      const entryName = exportPath.slice(2);
      const lessonName = entryName.replace('linear-algebra/', '');
      return [
        entryName,
        fileURLToPath(
          new URL(`../../src/linear-algebra/lessons/${lessonName}.ts`, import.meta.url),
        ),
      ];
    }),
);

export default defineConfig({
  // Figure media is emitted as files (via `?no-inline` imports) rather than base64-inlined
  // into the lesson modules. A relative base makes each reference a
  // `new URL('./assets/…', import.meta.url)` the consumer's bundler can resolve and copy,
  // wherever the package sits in their tree.
  base: './',
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('../../src', import.meta.url)),
    },
  },
  build: {
    lib: {
      entry: {
        index: fileURLToPath(new URL('./src/index.ts', import.meta.url)),
        ...lessonEntries,
      },
      formats: ['es'],
      fileName: (_format, entryName) => `${entryName}.js`,
    },
    outDir: 'dist',
    rollupOptions: {
      external: ['manim-web'],
      output: {
        // Lib mode would otherwise emit media unhashed, beside the lesson modules at the
        // package root: a subdirectory keeps the two apart and the hash lets a consumer
        // cache a figure immutably.
        assetFileNames: 'assets/[name]-[hash][extname]',
      },
    },
  },
});
