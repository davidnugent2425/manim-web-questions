import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';

// Dev server for the browser e2e harness: a plain HTML page that mounts the package's
// fixture scenes straight from `src/`, so the tests exercise the live source (and the
// dev-only `window.__test` probes, which production builds strip).
export default defineConfig({
  root: fileURLToPath(new URL('./e2e/harness', import.meta.url)),
  server: { port: 8080, strictPort: true },
});
