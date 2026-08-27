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
    },
  },
});
