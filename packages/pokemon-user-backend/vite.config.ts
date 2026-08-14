/// <reference types='vitest' />
import { defineConfig } from 'vitest/config';
import { nxViteTsPaths } from '@nx/vite/plugins/nx-tsconfig-paths.plugin';

export default defineConfig({
  root: __dirname,
  // a package-local node_modules/.vite breaks pnpm bin resolution from this
  // directory, so the cache lives at the workspace root like pokemon-ui's
  cacheDir: '../../node_modules/.vite/packages/pokemon-user-backend',
  plugins: [nxViteTsPaths()],
  build: {
    ssr: true,
    outDir: './dist',
    emptyOutDir: true,
    sourcemap: true,
    minify: false,
    rolldownOptions: {
      input: 'src/main.ts',
      output: {
        format: 'cjs',
        entryFileNames: '[name].js',
      },
      external: [
        /^@nestjs\//,
        /^@mikro-orm\//,
        'reflect-metadata',
        'rxjs',
        /^rxjs\//,
        'pg',
        'pg-native',
        /^class-validator/,
        /^class-transformer/,
        'express',
        /^node:.*/,
        'tslib',
      ],
    },
  },
  ssr: {
    noExternal: true,
  },
  test: {
    globals: true,
    root: __dirname,
    environment: 'node',
    include: ['src/**/*.{test,spec}.{ts,mts}'],
    reporters: ['default'],
    coverage: {
      reportsDirectory: '../../coverage/packages/pokemon-user-backend',
      provider: 'v8',
    },
  },
});
