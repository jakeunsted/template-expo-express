import path from 'node:path';
import { defineConfig } from 'vitest/config';

// Covers the logic in src/lib. Screens are checked in a simulator.
export default defineConfig({
  test: { include: ['test/**/*.test.ts'] },
  resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
});
