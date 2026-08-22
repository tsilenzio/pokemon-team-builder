import { join } from 'path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    watch: false,
    environment: 'node',
    include: ['src/**/*.spec.ts'],
    globals: true,
    root: __dirname,
    // @nx/vitest:test silences all testing output when omitted
    reporters: ['default'],
    alias: {
      '@interview/pokemon-api-types': join(
        __dirname,
        '../pokemon-api-types/src/index.ts'
      ),
    },
    setupFiles: ['./src/support/test-setup.ts'],
  },
  plugins: [],
});
