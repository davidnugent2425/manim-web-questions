import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vitest/config';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    // Bind to localhost by default. Use `pnpm dev:host` (vite --host 0.0.0.0) when
    // the dev server needs to be reachable from outside this machine/container.
    port: 8080,
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts', 'packages/manim-web-questions/tests/**/*.test.ts'],
  },
});
