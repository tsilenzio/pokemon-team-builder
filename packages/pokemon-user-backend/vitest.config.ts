import { join } from 'path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    watch: false,
    globals: true,
    root: __dirname,
    // @nx/vitest:test silences all testing output when omitted
    reporters: ['default'],
    // vitest resolves bare specifiers with node before vite plugins run,
    // so the shared types alias has to live here
    alias: {
      '@interview/pokemon-api-types': join(
        __dirname,
        '../pokemon-api-types/src/index.ts'
      ),
    },
  },
  plugins: [],
});
